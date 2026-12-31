import { usePortal } from '../../context/PortalContext';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, ArrowLeft, ArrowRight, Check, Download, FileText, LogOut, Printer, RotateCcw, ShieldCheck, X } from 'lucide-react';
import './generator.css';
import { encodeQr, qrToPng } from './qr';
import { buildLayout, Layout, Op } from './layout';
import { buildPernyataanLayout } from './layoutPernyataan';
import { buildPdf } from './pdf';
import { buildDocx } from './docx';
import { buildDocxPernyataan } from './docxPernyataan';
import { buildMeta, newDocId } from './meta';
import {
  AGAMA, DOC_LABEL, DocKind, DocMeta, JENIS_KELAMIN, KEWARGANEGARAAN, MONTHS_ID, PAPERS, PaperKey, PROGRAMS, SuratData,
  SuratSettings, emptyData, programLabel,
} from './types';
import {
  FieldErrors, completeness, normalizeData, validateAll, validateDocs, validateStep1, validateStep2, validateStep3, validateStep4,
} from './validation';

const STEPS = ['Jenis Surat', 'Penjamin', 'Warga Binaan', 'Program', 'Data Surat', 'Preview', 'Unduh'];
/** Jumlah langkah pengisian (sebelum Preview). */
const FORM_STEPS = 5;
const PREVIEW_STEP = 5;
const LAST_STEP = 6;
const KINDS: DocKind[] = ['jaminan', 'pernyataan'];
const SHORT: Record<DocKind, string> = { jaminan: 'Surat Jaminan', pernyataan: 'Surat Pernyataan' };
const TEMPLATE_URL = `${import.meta.env.BASE_URL}templates/FORM_SURAT_JAMINAN_KELUARGA.docx`;

interface BuiltDoc {
  meta: DocMeta;
  layout: Layout;
  qrPng: Uint8Array;
}
interface Built {
  data: SuratData;
  settings: SuratSettings;
  docs: Partial<Record<DocKind, BuiltDoc>>;
}

function saveBlob(bytes: Uint8Array, name: string, type: string) {
  const blob = new Blob([bytes as BlobPart], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

const xmlEsc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function opsToSvg(layout: Layout): string {
  const parts: string[] = [];
  for (const op of layout.ops) {
    if (op.k === 'text') {
      const fam = op.serif ? "'Times New Roman',Times,serif" : "Arial,Helvetica,'Liberation Sans',sans-serif";
      parts.push(`<text x="${op.x.toFixed(2)}" y="${op.y.toFixed(2)}" font-size="${op.size}" font-family="${fam}" font-weight="${op.bold ? 700 : 400}" xml:space="preserve">${xmlEsc(op.s)}</text>`);
    } else if (op.k === 'rect') {
      parts.push(`<rect x="${op.x}" y="${op.y}" width="${op.w}" height="${op.h}" fill="none" stroke="#000" stroke-width="${op.lw}"/>`);
    } else if (op.k === 'line') {
      parts.push(`<line x1="${op.x1}" y1="${op.y1}" x2="${op.x2}" y2="${op.y2}" stroke="${op.color ?? '#000'}" stroke-width="${op.lw}"/>`);
    } else {
      const quiet = 4;
      const m = op.size / (op.qr.size + quiet * 2);
      parts.push(`<rect x="${op.x}" y="${op.y}" width="${op.size}" height="${op.size}" fill="#fff"/>`);
      for (let r = 0; r < op.qr.size; r++) {
        let c = 0;
        while (c < op.qr.size) {
          if (!op.qr.modules[r][c]) { c++; continue; }
          let e = c;
          while (e < op.qr.size && op.qr.modules[r][e]) e++;
          parts.push(`<rect x="${(op.x + (c + quiet) * m).toFixed(3)}" y="${(op.y + (r + quiet) * m).toFixed(3)}" width="${((e - c) * m + 0.02).toFixed(3)}" height="${(m + 0.02).toFixed(3)}" fill="#000"/>`);
          c = e;
        }
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${layout.width} ${layout.height}" width="${layout.width}pt" height="${layout.height}pt"><rect width="100%" height="100%" fill="#fff"/>${parts.join('')}</svg>`;
}

function printLayouts(layouts: Layout[]) {
  const layout = layouts[0];
  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;';
  document.body.appendChild(iframe);
  const d = iframe.contentDocument!;
  d.open();
  d.write(`<!doctype html><html><head><meta charset="utf-8"><title>${layouts.length > 1 ? 'Surat Jaminan dan Pernyataan' : 'Surat'}</title><style>
    @page { size: ${layout.width}pt ${layout.height}pt; margin: 0 }
    html,body{margin:0;padding:0;background:#fff}
    svg{display:block;width:${layout.width}pt;height:${layout.height}pt}
    .pg{page-break-after:always;break-after:page}
    .pg:last-child{page-break-after:auto;break-after:auto}
  </style></head><body>${layouts.map((l) => `<div class="pg">${opsToSvg(l)}</div>`).join('')}</body></html>`);
  d.close();
  const go = () => {
    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
    setTimeout(() => iframe.remove(), 60000);
  };
  setTimeout(go, 250);
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  /** true hanya untuk author yang login: menampilkan pengaturan administrator */
  /** data akun untuk mengisi penjamin otomatis (masih bisa diubah) */
  prefill?: { nama: string; alamat: string; telp: string };
  /** tombol keluar akun pada header */
  onSignOut?: () => void | Promise<void>;
}

export function SuratJaminanGenerator({ isOpen, onClose, prefill, onSignOut }: Props) {
  const [step, setStep] = useState(0);
  const fresh = useCallback((): SuratData => {
    const d = emptyData();
    if (prefill) d.penjamin = { ...d.penjamin, nama: prefill.nama, alamat: prefill.alamat, telp: prefill.telp };
    return d;
  }, [prefill?.nama, prefill?.alamat, prefill?.telp]); // eslint-disable-line react-hooks/exhaustive-deps
  const [data, setData] = useState<SuratData>(() => fresh());
  const { suratSettings: settings } = usePortal();
  const [touched, setTouched] = useState<Record<number, boolean>>({});
  const [built, setBuilt] = useState<Built | null>(null);
  const [building, setBuilding] = useState(false);
  const [buildError, setBuildError] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState('');
  const [notice, setNotice] = useState('');
  const idRef = useRef<Partial<Record<DocKind, { year: string; id: string }>>>({});
  const [pv, setPv] = useState<DocKind>('jaminan');

  const effectiveSettings = useMemo<SuratSettings>(
    () => ({
      ...settings,
      siteUrl: settings.siteUrl.trim() || (typeof window !== 'undefined' ? window.location.origin : ''),
    }),
    [settings]
  );

  const errors = useMemo<FieldErrors>(() => validateAll(data), [data]);
  const stepErrors = useMemo(
    () => [validateDocs(data), validateStep1(data), validateStep2(data), validateStep3(data), validateStep4(data)],
    [data]
  );
  const selected = KINDS.filter((k) => data.docs[k]);
  const activeKind: DocKind = selected.includes(pv) ? pv : selected[0] ?? 'jaminan';
  const prog = completeness(data);
  const percent = Math.round((prog.valid / prog.total) * 100);

  const set = (path: string, value: string) => {
    setConfirmed(false);
    setData((d) => {
      const c = structuredClone(d) as SuratData & Record<string, any>;
      const [a, b] = path.split('.');
      if (b) (c as any)[a][b] = value;
      else (c as any)[a] = value;
      return c;
    });
  };

  const toggleDoc = (k: DocKind) => {
    setConfirmed(false);
    setData((d) => ({ ...d, docs: { ...d.docs, [k]: !d.docs[k] } }));
  };

  const reset = useCallback(() => {
    setData(fresh());
    setStep(0);
    setTouched({});
    setBuilt(null);
    setConfirmed(false);
    setNotice('');
    idRef.current = {};
  }, [fresh]);

  // Bersihkan data pribadi saat generator ditutup
  useEffect(() => {
    if (!isOpen) reset();
  }, [isOpen, reset]);

  // Bangun dokumen (layout, kode, QR) saat masuk ke preview/unduh
  useEffect(() => {
    if (!isOpen || step < PREVIEW_STEP) return;
    if (Object.keys(errors).length) return;
    let cancelled = false;
    (async () => {
      setBuilding(true);
      setBuildError('');
      try {
        const clean = normalizeData(data);
        const docs: Partial<Record<DocKind, BuiltDoc>> = {};
        for (const kind of KINDS) {
          if (!clean.docs[kind]) continue;
          const cur = idRef.current[kind];
          if (!cur || cur.year !== clean.surat.tahun) {
            idRef.current[kind] = { year: clean.surat.tahun, id: newDocId(clean.surat.tahun, kind) };
          }
          const meta = await buildMeta(idRef.current[kind]!.id, clean, effectiveSettings);
          const qr = encodeQr(meta.verifyUrl);
          const layout =
            kind === 'jaminan'
              ? await buildLayout(clean, effectiveSettings, meta, qr)
              : await buildPernyataanLayout(clean, effectiveSettings, meta, qr);
          docs[kind] = { meta, layout, qrPng: qrToPng(qr, 8, 4) };
        }
        if (cancelled) return;
        setBuilt({ data: clean, settings: effectiveSettings, docs });
      } catch (e) {
        if (!cancelled) setBuildError(e instanceof Error ? e.message : 'Gagal menyusun dokumen.');
      } finally {
        if (!cancelled) setBuilding(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isOpen, step, data, effectiveSettings, errors]);

  const svg = useMemo(() => {
    const l = built?.docs[activeKind]?.layout;
    return l ? opsToSvg(l) : '';
  }, [built, activeKind]);

  if (!isOpen) return null;

  const stepHasErrors = (i: number) => i < FORM_STEPS && Object.keys(stepErrors[i]).length > 0;
  const firstInvalid = [0, 1, 2, 3, 4].find(stepHasErrors);

  const goNext = () => {
    if (step < FORM_STEPS && stepHasErrors(step)) {
      setTouched((t) => ({ ...t, [step]: true }));
      return;
    }
    setStep((s) => Math.min(LAST_STEP, s + 1));
  };

  const jump = (i: number) => {
    if (i <= step) return setStep(i);
    // melompat maju hanya jika semua langkah sebelumnya valid
    for (let k = 0; k < Math.min(i, FORM_STEPS); k++) {
      if (stepHasErrors(k)) {
        setTouched((t) => ({ ...t, [k]: true }));
        setStep(k);
        return;
      }
    }
    setStep(i);
  };

  const fname = (kind: DocKind | 'all') => {
    const slug = (built?.data.binaan.nama ?? 'surat').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30);
    const head = kind === 'all' ? 'Surat-Jaminan-dan-Pernyataan' : kind === 'jaminan' ? 'Surat-Jaminan' : 'Surat-Pernyataan';
    return `${head}-${slug || 'keluarga'}${kind === 'all' ? '' : `-${built?.docs[kind]?.meta.id ?? ''}`}`;
  };

  const run = async (label: string, fn: () => Promise<void>) => {
    setBusy(label);
    setNotice('');
    try {
      await fn();
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'Terjadi kesalahan.');
    } finally {
      setBusy('');
    }
  };

  const downloadDocx = (kind: DocKind) =>
    run(`docx-${kind}`, async () => {
      const d = built?.docs[kind];
      if (!built || !d) return;
      const res = await fetch(TEMPLATE_URL, { cache: 'no-cache' });
      if (!res.ok) throw new Error('Template Word tidak ditemukan di server (public/templates). Hubungi administrator.');
      const tpl = await res.arrayBuffer();
      const bytes =
        kind === 'jaminan'
          ? await buildDocx(tpl, built.data, built.settings, d.meta, d.qrPng)
          : await buildDocxPernyataan(tpl, built.data, built.settings, d.meta, d.qrPng);
      saveBlob(bytes, `${fname(kind)}.docx`, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    });

  const downloadPdf = (kind: DocKind) =>
    run(`pdf-${kind}`, async () => {
      const d = built?.docs[kind];
      if (!d) return;
      saveBlob(await buildPdf(d.layout, d.meta, DOC_LABEL[kind]), `${fname(kind)}.pdf`, 'application/pdf');
    });

  const downloadPdfAll = () =>
    run('pdf-all', async () => {
      const list = selected.map((k) => built?.docs[k]).filter(Boolean) as BuiltDoc[];
      if (!list.length) return;
      saveBlob(await buildPdf(list.map((x) => x.layout), list[0].meta, 'Surat Jaminan dan Pernyataan'), `${fname('all')}.pdf`, 'application/pdf');
    });

  const builtLayouts = selected.map((k) => built?.docs[k]?.layout).filter(Boolean) as Layout[];
  const allTooLong = [...new Set(builtLayouts.flatMap((l) => l.tooLong))];
  const allReplaced = [...new Set(builtLayouts.flatMap((l) => l.replacedChars))];
  const anyOverflow = builtLayouts.some((l) => l.overflow);
  const canExport = !!built && confirmed && !building && builtLayouts.length === selected.length && !anyOverflow && allTooLong.length === 0;

  const Field = (p: {
    path: string; label: string; value: string; stepIdx: number; placeholder?: string;
    type?: string; max?: number; multiline?: boolean; hint?: string; inputMode?: 'numeric' | 'tel' | 'text';
  }) => {
    const err = touched[p.stepIdx] ? errors[p.path] : '';
    const common = {
      id: `f-${p.path}`,
      value: p.value,
      placeholder: p.placeholder,
      maxLength: p.max,
      'aria-invalid': !!err,
      className: `sjg-input${err ? ' is-error' : ''}`,
      onChange: (e: { target: { value: string } }) => set(p.path, e.target.value),
    };
    return (
      <div className="sjg-field">
        <label htmlFor={`f-${p.path}`}>{p.label}</label>
        {p.multiline ? <textarea rows={3} {...common} /> : <input type="text" inputMode={p.inputMode} {...common} />}
        {err ? <p className="sjg-err">{err}</p> : p.hint ? <p className="sjg-hint">{p.hint}</p> : null}
      </div>
    );
  };

  return (
    <div className="sjg-overlay" role="dialog" aria-modal="true" aria-label="Generator Surat Jaminan dan Pernyataan">
      <div className="sjg-shell">
        <header className="sjg-head">
          <div className="sjg-title">
            <FileText size={20} />
            <div>
              <h2>Generator Surat Jaminan &amp; Pernyataan</h2>
              <p>Format resmi Lapas Kelas IIA Metro · gratis untuk pengguna terdaftar</p>
            </div>
          </div>
          <div className="sjg-head-actions">
            {onSignOut && (
              <button type="button" className="sjg-icon-btn" onClick={() => void onSignOut()} title="Keluar dari akun">
                <LogOut size={18} />
              </button>
            )}
            <button type="button" className="sjg-icon-btn" onClick={onClose} title="Tutup (data isian dihapus)">
              <X size={18} />
            </button>
          </div>
        </header>

        <nav className="sjg-steps" aria-label="Langkah">
          {STEPS.map((s, i) => (
            <button key={s} type="button" onClick={() => jump(i)} className={`sjg-step${i === step ? ' active' : ''}${i < step && !stepHasErrors(i) ? ' done' : ''}${i < FORM_STEPS && touched[i] && stepHasErrors(i) ? ' bad' : ''}`}>
              <span className="sjg-dot">{i < step && !stepHasErrors(i) ? <Check size={12} /> : i + 1}</span>
              <span className="sjg-step-label">{s}</span>
            </button>
          ))}
        </nav>

        <div className="sjg-progress" aria-label={`Kelengkapan data ${percent} persen`}>
          <div className="sjg-bar"><div style={{ width: `${percent}%` }} /></div>
          <span>{prog.valid}/{prog.total} isian valid ({percent}%)</span>
        </div>

        <main className="sjg-body">
          {step === 0 && (
            <section>
              <h3>1. Pilih surat yang dibuat</h3>
              <p className="sjg-hint">Data yang sama dipakai untuk kedua surat, jadi cukup diisi satu kali.</p>
              <div className="sjg-programs" role="group" aria-label="Jenis surat">
                {KINDS.map((k) => (
                  <button key={k} type="button" role="checkbox" aria-checked={data.docs[k]} className={`sjg-prog${data.docs[k] ? ' on' : ''}`} onClick={() => toggleDoc(k)}>
                    <strong>{data.docs[k] ? '✓ ' : ''}{DOC_LABEL[k]}</strong>
                    <span>{k === 'jaminan' ? 'Dibuat oleh keluarga (penjamin)' : 'Dibuat oleh warga binaan'}</span>
                  </button>
                ))}
              </div>
              {touched[0] && errors['docs'] && <p className="sjg-err">{errors['docs']}</p>}
            </section>
          )}

          {step === 1 && (
            <section>
              <h3>2. Data Penjamin</h3>
              <div className="sjg-grid">
                <div className="sjg-span">{Field({ path: 'penjamin.nama', label: 'Nama lengkap', value: data.penjamin.nama, stepIdx: 1, max: 80, placeholder: 'Sesuai KTP' })}</div>
                {data.docs.jaminan && Field({ path: 'penjamin.umur', label: 'Umur (tahun)', value: data.penjamin.umur, stepIdx: 1, max: 3, inputMode: 'numeric' })}
                {Field({ path: 'penjamin.telp', label: 'No. Telp/HP', value: data.penjamin.telp, stepIdx: 1, max: 20, inputMode: 'tel', placeholder: '08xxxxxxxxxx' })}
                {data.docs.jaminan && Field({ path: 'penjamin.pekerjaan', label: 'Pekerjaan/Jabatan', value: data.penjamin.pekerjaan, stepIdx: 1, max: 45 })}
                {data.docs.jaminan && Field({ path: 'penjamin.hubungan', label: 'Hubungan dengan warga binaan', value: data.penjamin.hubungan, stepIdx: 1, max: 40, placeholder: 'Contoh: Ibu kandung' })}
                <div className="sjg-span">{Field({ path: 'penjamin.alamat', label: 'Alamat lengkap', value: data.penjamin.alamat, stepIdx: 1, max: 240, multiline: true, hint: 'Jalan, RT/RW, kelurahan, kecamatan, kota.' })}</div>
              </div>
            </section>
          )}

          {step === 2 && (
            <section>
              <h3>3. Data Warga Binaan</h3>
              <div className="sjg-grid">
                <div className="sjg-span">{Field({ path: 'binaan.nama', label: 'Nama warga binaan', value: data.binaan.nama, stepIdx: 2, max: 80 })}</div>
                {Field({ path: 'binaan.umur', label: 'Umur (tahun)', value: data.binaan.umur, stepIdx: 2, max: 3, inputMode: 'numeric' })}
                {Field({ path: 'binaan.tempat', label: 'Menjalani pidana di', value: data.binaan.tempat, stepIdx: 2, max: 45 })}
                {data.docs.pernyataan && (
                  <>
                    <div className="sjg-field">
                      <label htmlFor="f-binaan.jk">Jenis kelamin</label>
                      <select id="f-binaan.jk" className={`sjg-input${touched[2] && errors['binaan.jk'] ? ' is-error' : ''}`} value={data.binaan.jk} onChange={(e) => set('binaan.jk', e.target.value)}>
                        <option value="">Pilih…</option>
                        {JENIS_KELAMIN.map((x) => <option key={x} value={x}>{x}</option>)}
                      </select>
                      {touched[2] && errors['binaan.jk'] && <p className="sjg-err">{errors['binaan.jk']}</p>}
                    </div>
                    <div className="sjg-field">
                      <label htmlFor="f-binaan.agama">Agama</label>
                      <select id="f-binaan.agama" className={`sjg-input${touched[2] && errors['binaan.agama'] ? ' is-error' : ''}`} value={data.binaan.agama} onChange={(e) => set('binaan.agama', e.target.value)}>
                        <option value="">Pilih…</option>
                        {AGAMA.map((x) => <option key={x} value={x}>{x}</option>)}
                      </select>
                      {touched[2] && errors['binaan.agama'] && <p className="sjg-err">{errors['binaan.agama']}</p>}
                    </div>
                    <div className="sjg-field">
                      <label htmlFor="f-binaan.kewarganegaraan">Kewarganegaraan</label>
                      <select id="f-binaan.kewarganegaraan" className="sjg-input" value={data.binaan.kewarganegaraan} onChange={(e) => set('binaan.kewarganegaraan', e.target.value)}>
                        {KEWARGANEGARAAN.map((x) => <option key={x} value={x}>{x}</option>)}
                      </select>
                    </div>
                    {Field({ path: 'binaan.perkara', label: 'Perkara', value: data.binaan.perkara, stepIdx: 2, max: 80, placeholder: 'Contoh: Pasal 363 KUHP' })}
                    {Field({ path: 'binaan.pidana', label: 'Pidana (lama)', value: data.binaan.pidana, stepIdx: 2, max: 40, placeholder: 'Contoh: 2 Tahun 6 Bulan' })}
                  </>
                )}
              </div>
            </section>
          )}

          {step === 3 && (
            <section>
              <h3>4. Jenis Program</h3>
              <p className="sjg-hint">Pilihan ini otomatis masuk ke redaksi surat yang dibuat.</p>
              <div className="sjg-programs" role="radiogroup">
                {PROGRAMS.map((p) => (
                  <button key={p.key} type="button" role="radio" aria-checked={data.program === p.key} className={`sjg-prog${data.program === p.key ? ' on' : ''}`} onClick={() => set('program', p.key)}>
                    <strong>{p.label}</strong>
                    <span>{p.hint}</span>
                  </button>
                ))}
              </div>
              {touched[3] && errors['program'] && <p className="sjg-err">{errors['program']}</p>}
            </section>
          )}

          {step === 4 && (
            <section>
              <h3>5. Data Surat</h3>
              <div className="sjg-field" style={{ marginBottom: 16 }}>
                <label>Ukuran kertas cetak</label>
                <div className="sjg-programs" role="radiogroup" aria-label="Ukuran kertas">
                  {(Object.keys(PAPERS) as PaperKey[]).map((k) => (
                    <button key={k} type="button" role="radio" aria-checked={data.paper === k} className={`sjg-prog${data.paper === k ? ' on' : ''}`} onClick={() => set('paper', k)}>
                      <strong>{PAPERS[k].label}</strong>
                      <span>{PAPERS[k].mm}{k === 'f4' ? ' · sesuai template asli' : ' · tata letak dipadatkan sedikit'}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="sjg-grid">
                {Field({ path: 'surat.kota', label: 'Kota', value: data.surat.kota, stepIdx: 4, max: 30 })}
                {Field({ path: 'surat.tanggal', label: 'Tanggal', value: data.surat.tanggal, stepIdx: 4, max: 2, inputMode: 'numeric' })}
                <div className="sjg-field">
                  <label htmlFor="f-surat.bulan">Bulan</label>
                  <select id="f-surat.bulan" className="sjg-input" value={data.surat.bulan} onChange={(e) => set('surat.bulan', e.target.value)}>
                    {MONTHS_ID.map((m, i) => <option key={m} value={String(i + 1)}>{m}</option>)}
                  </select>
                </div>
                {Field({ path: 'surat.tahun', label: 'Tahun', value: data.surat.tahun, stepIdx: 4, max: 4, inputMode: 'numeric' })}
              </div>
            </section>
          )}

          {step === 5 && (
            <section>
              <h3>6. Preview &amp; pemeriksaan</h3>
              {Object.keys(errors).length > 0 ? (
                <div className="sjg-warn"><AlertTriangle size={16} /> Masih ada isian yang belum benar. Perbaiki langkah {(firstInvalid ?? 0) + 1} dahulu.</div>
              ) : buildError ? (
                <div className="sjg-warn"><AlertTriangle size={16} /> {buildError}</div>
              ) : (
                <>
                  {anyOverflow && <div className="sjg-warn"><AlertTriangle size={16} /> Isi surat tidak muat dalam satu halaman. Persingkat alamat atau isian lain.</div>}
                  {allTooLong.length > 0 && <div className="sjg-warn"><AlertTriangle size={16} /> Isian terlalu panjang untuk satu baris: {allTooLong.join(', ')}. Persingkat agar format tidak bergeser.</div>}
                  {allReplaced.length > 0 && <div className="sjg-warn"><AlertTriangle size={16} /> Karakter {allReplaced.map((c) => `"${c}"`).join(' ')} tidak didukung pada PDF/preview dan tampil sebagai "?". File Word tetap memuatnya.</div>}
                  {selected.length > 1 && (
                    <div className="sjg-programs" role="tablist" aria-label="Pilih surat untuk preview" style={{ marginBottom: 12 }}>
                      {selected.map((k) => (
                        <button key={k} type="button" role="tab" aria-selected={activeKind === k} className={`sjg-prog${activeKind === k ? ' on' : ''}`} onClick={() => setPv(k)}>
                          <strong>{SHORT[k]}</strong>
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="sjg-preview-wrap">
                    {building && !built ? <p className="sjg-hint">Menyusun dokumen…</p> : <div className="sjg-paper" dangerouslySetInnerHTML={{ __html: svg }} />}
                  </div>
                  <label className="sjg-check">
                    <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
                    <span>Saya sudah memeriksa seluruh isian pada preview dan data sudah benar.</span>
                  </label>
                </>
              )}
            </section>
          )}

          {step === 6 && (
            <section>
              <h3>7. Unduh &amp; cetak</h3>
              {!canExport ? (
                <div className="sjg-warn"><AlertTriangle size={16} /> Kembali ke langkah Preview, periksa surat, lalu centang pernyataan pemeriksaan.</div>
              ) : (
                <>
                  {selected.map((k) => (
                    <div key={k} style={{ marginBottom: 18 }}>
                      <div className="sjg-doc-id">
                        <ShieldCheck size={18} />
                        <div>
                          <strong>{SHORT[k]} · {built!.docs[k]!.meta.id}</strong>
                          <span>Kode verifikasi {built!.docs[k]!.meta.code} · dibuat {built!.docs[k]!.meta.createdLabel}</span>
                        </div>
                      </div>
                      <div className="sjg-actions">
                        <button type="button" className="sjg-btn primary" disabled={!!busy} onClick={() => downloadDocx(k)}><Download size={16} /> {busy === `docx-${k}` ? 'Menyusun…' : 'Unduh Word (.docx)'}</button>
                        <button type="button" className="sjg-btn primary" disabled={!!busy} onClick={() => downloadPdf(k)}><Download size={16} /> {busy === `pdf-${k}` ? 'Menyusun…' : 'Unduh PDF'}</button>
                        <button type="button" className="sjg-btn" onClick={() => printLayouts([built!.docs[k]!.layout])}><Printer size={16} /> Cetak langsung</button>
                      </div>
                    </div>
                  ))}
                  {selected.length > 1 && (
                    <div className="sjg-actions">
                      <button type="button" className="sjg-btn primary" disabled={!!busy} onClick={downloadPdfAll}><Download size={16} /> {busy === 'pdf-all' ? 'Menyusun…' : 'Unduh PDF gabungan (2 halaman)'}</button>
                      <button type="button" className="sjg-btn" onClick={() => printLayouts(builtLayouts)}><Printer size={16} /> Cetak keduanya</button>
                    </div>
                  )}
                  {notice && <div className="sjg-warn"><AlertTriangle size={16} /> {notice}</div>}
                  <ul className="sjg-notes">
                    <li>Surat <strong>belum sah</strong> sampai ditempel materai Rp10.000 dan ditandatangani. Surat Jaminan ditandatangani penjamin dan disahkan Kepala Lapas serta Lurah/Kepala Desa; Surat Pernyataan ditandatangani warga binaan dan disahkan Kepala Lapas.</li>
                    <li>QR code hanya berisi ID dokumen dan kode verifikasi, tanpa data pribadi.</li>
                    <li>Cetak pada kertas {built!.data.paper === 'a4' ? 'A4 (210 × 297 mm)' : 'F4 (215 × 330 mm)'} dengan skala 100% (jangan pilih "fit to page").</li>
                    <li>Data yang Anda isi diproses di perangkat Anda sendiri, tidak dikirim ke server, dan dihapus saat jendela ini ditutup.</li>
                  </ul>
                  <button type="button" className="sjg-btn ghost" onClick={reset}><RotateCcw size={14} /> Buat surat baru</button>
                </>
              )}
            </section>
          )}
        </main>

        <footer className="sjg-foot">
          <button type="button" className="sjg-btn ghost" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}><ArrowLeft size={16} /> Kembali</button>
          <span className="sjg-foot-note">{program(data)}</span>
          {step < LAST_STEP && (
            <button type="button" className="sjg-btn primary" disabled={step === PREVIEW_STEP && !canExport} onClick={goNext}>
              {step === PREVIEW_STEP ? 'Lanjut ke unduh' : 'Lanjut'} <ArrowRight size={16} />
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}

function program(d: SuratData) {
  return d.program ? `Program: ${programLabel(d.program)}` : '';
}

export type { Op };
