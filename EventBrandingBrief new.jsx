import { useState, useCallback, useRef, useEffect } from "react";

// ─── EmailJS Config ──────────────────────────────────────────────────────────
// 1. اذهب إلى https://www.emailjs.com وأنشئ حساب مجاني
// 2. أنشئ Email Service واربطه بـ Gmail
// 3. أنشئ Email Template واستخدم المتغيرات الموجودة أدناه
// 4. ضع بياناتك هنا:
const EMAILJS_SERVICE_ID  = "service_branding";
const EMAILJS_TEMPLATE_ID = "template_branding";
const EMAILJS_PUBLIC_KEY  = "ikLqC_o3WJCuj7lBu";
const RECIPIENT_EMAIL     = "Desokyahmed99@gmail.com";

// ─── Icons ───────────────────────────────────────────────────────────────────
const ArrowRight = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
  </svg>
);
const ArrowLeft = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
  </svg>
);
const UploadIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
    <polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
  </svg>
);
const CheckIcon = () => (
  <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="1.5,6 4.5,9 10.5,3"/>
  </svg>
);
const SparkleIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#8B7CF6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);
const LoadingSpinner = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="animate-spin">
    <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
  </svg>
);
const MailIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#8B7CF6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
  </svg>
);

// ─── Data ─────────────────────────────────────────────────────────────────────
const MOOD_WORDS = ["Elegant","Bold","Playful","Luxurious","Minimalist","Energetic","Intimate","Festive","Sophisticated","Creative","Warm","Modern"];

const LOGO_STYLES = [
  { id: "wordmark",    name: "Wordmark",   hint: "اسم البراند كنص مصمم",  glyph: "Aa" },
  { id: "lettermark", name: "Lettermark", hint: "حروف أولى مصممة",        glyph: "LM" },
  { id: "emblem",     name: "Emblem",     hint: "شعار ضمن شكل",           glyph: "⬡"  },
  { id: "abstract",   name: "Abstract",   hint: "رمز تجريدي معبّر",       glyph: "◎" },
];

const COLOR_PALETTE = [
  "#1a1a2e","#16213e","#C9A44B","#E8D5B0",
  "#8B1A4A","#F4A7B9","#2D6A4F","#95D5B2",
  "#F77F00","#023E8A","#4A4A4A","#E63946",
];

const APPLICATIONS = [
  { id: "cards",        label: "Business Cards",         sub: "بطاقات أعمال" },
  { id: "social",       label: "Social Media Kit",       sub: "قوالب سوشيال ميديا" },
  { id: "brochure",     label: "Brochure / Menu",        sub: "بروشور أو منيو" },
  { id: "signage",      label: "Event Signage",          sub: "لافتات وبانرات" },
  { id: "presentation", label: "Presentation Template",  sub: "قالب عروض تقديمية" },
  { id: "merch",        label: "Branded Merchandise",    sub: "هدايا ومطبوعات" },
  { id: "email",        label: "Email Signature",        sub: "توقيع البريد الإلكتروني" },
  { id: "website",      label: "Website / Landing Page", sub: "موقع أو صفحة هبوط" },
];

// ─── Tailwind class helpers ───────────────────────────────────────────────────
const inputCls = `
  w-full bg-zinc-50 dark:bg-zinc-800/60
  border border-zinc-200 dark:border-zinc-700
  rounded-xl px-4 py-2.5 text-sm text-zinc-900 dark:text-zinc-100
  placeholder:text-zinc-400 dark:placeholder:text-zinc-500
  outline-none transition-all duration-200
  focus:border-violet-400 dark:focus:border-violet-500
  focus:ring-2 focus:ring-violet-400/20 dark:focus:ring-violet-500/20
`;

// ─── Sub-components ───────────────────────────────────────────────────────────
function FieldGroup({ label, hint, children }) {
  return (
    <div className="mb-5">
      <label className="block text-xs font-semibold tracking-wide text-zinc-500 dark:text-zinc-400 mb-1.5 uppercase">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-[11px] text-zinc-400 dark:text-zinc-500">{hint}</p>}
    </div>
  );
}

function TagChip({ label, selected, onToggle }) {
  return (
    <button
      onClick={onToggle}
      className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all duration-200 cursor-pointer select-none
        ${selected
          ? "bg-violet-100 dark:bg-violet-900/40 border-violet-400 dark:border-violet-500 text-violet-700 dark:text-violet-300"
          : "bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400 hover:border-violet-300 dark:hover:border-violet-600 hover:text-violet-600 dark:hover:text-violet-400"
        }`}
    >
      {label}
    </button>
  );
}

function StyleCard({ style, selected, onSelect }) {
  return (
    <button
      onClick={onSelect}
      className={`p-4 rounded-2xl border text-left transition-all duration-200 cursor-pointer
        ${selected
          ? "border-violet-400 dark:border-violet-500 bg-violet-50/80 dark:bg-violet-900/20"
          : "border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800/60 hover:border-violet-200 dark:hover:border-violet-700"
        }`}
    >
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 text-base font-bold transition-all duration-200
        ${selected
          ? "bg-violet-100 dark:bg-violet-800/50 text-violet-700 dark:text-violet-300"
          : "bg-zinc-100 dark:bg-zinc-700 text-zinc-500 dark:text-zinc-400"
        }`}>
        {style.glyph}
      </div>
      <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-0.5">{style.name}</p>
      <p className="text-xs text-zinc-400 dark:text-zinc-500">{style.hint}</p>
    </button>
  );
}

function ColorSwatch({ color, selected, onToggle }) {
  return (
    <button
      onClick={onToggle}
      title={color}
      className={`w-8 h-8 rounded-full transition-all duration-200 cursor-pointer relative
        ${selected ? "ring-2 ring-offset-2 ring-zinc-800 dark:ring-zinc-200 dark:ring-offset-zinc-900 scale-110" : "hover:scale-110"}`}
      style={{ background: color }}
    >
      {selected && (
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="w-2 h-2 rounded-full bg-white/80 block" />
        </span>
      )}
    </button>
  );
}

function CheckItem({ item, checked, onToggle }) {
  return (
    <button
      onClick={onToggle}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-all duration-200 cursor-pointer
        ${checked
          ? "border-violet-400 dark:border-violet-500 bg-violet-50/80 dark:bg-violet-900/20"
          : "border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800/60 hover:border-violet-200 dark:hover:border-violet-700"
        }`}
    >
      <span className={`w-5 h-5 rounded-md border-2 flex-shrink-0 flex items-center justify-center transition-all duration-200
        ${checked
          ? "bg-violet-500 dark:bg-violet-600 border-violet-500 dark:border-violet-600"
          : "border-zinc-300 dark:border-zinc-600"
        }`}>
        {checked && <CheckIcon />}
      </span>
      <span>
        <span className="block text-sm font-medium text-zinc-800 dark:text-zinc-200">{item.label}</span>
        <span className="block text-xs text-zinc-400 dark:text-zinc-500">{item.sub}</span>
      </span>
    </button>
  );
}

// ─── Steps ────────────────────────────────────────────────────────────────────
function Step1({ data, onChange }) {
  return (
    <div>
      <FieldGroup label="اسم البراند">
        <input
          className={inputCls}
          type="text"
          placeholder="مثال: Lumière Events"
          value={data.brandName}
          onChange={e => onChange("brandName", e.target.value)}
        />
      </FieldGroup>
      <FieldGroup label="قصة الاسم" hint="أخبرنا بحرية — كل التفاصيل تفيد">
        <textarea
          className={inputCls + " resize-none"}
          rows={3}
          placeholder="ما الذي ألهمك لاختيار هذا الاسم؟ ما القصة وراءه؟"
          value={data.brandStory}
          onChange={e => onChange("brandStory", e.target.value)}
        />
      </FieldGroup>
      <FieldGroup label="القيم الجوهرية">
        <input
          className={inputCls}
          type="text"
          placeholder="مثال: الفخامة، الاهتمام بالتفاصيل، إسعاد الناس"
          value={data.brandValues}
          onChange={e => onChange("brandValues", e.target.value)}
        />
      </FieldGroup>
    </div>
  );
}

function Step2({ data, onChange }) {
  const toggleMood = useCallback((word) => {
    const cur = data.moodWords;
    if (cur.includes(word)) onChange("moodWords", cur.filter(w => w !== word));
    else if (cur.length < 4) onChange("moodWords", [...cur, word]);
  }, [data.moodWords, onChange]);

  return (
    <div>
      <FieldGroup label="الجمهور المستهدف">
        <input
          className={inputCls}
          type="text"
          placeholder="مثال: أزواج، شركات، VIP clients، مؤتمرات"
          value={data.targetAudience}
          onChange={e => onChange("targetAudience", e.target.value)}
        />
      </FieldGroup>
      <FieldGroup label="الكلمات المفتاحية للشعور العام" hint="اختر حتى 4 كلمات تعبّر عن الشعور المراد">
        <div className="flex flex-wrap gap-2 mt-1">
          {MOOD_WORDS.map(w => (
            <TagChip
              key={w}
              label={w}
              selected={data.moodWords.includes(w)}
              onToggle={() => toggleMood(w)}
            />
          ))}
        </div>
      </FieldGroup>
    </div>
  );
}

function Step3({ data, onChange }) {
  const fileRef = useRef(null);

  const toggleColor = useCallback((col) => {
    const cur = data.brandColors;
    if (cur.includes(col)) onChange("brandColors", cur.filter(c => c !== col));
    else if (cur.length < 3) onChange("brandColors", [...cur, col]);
  }, [data.brandColors, onChange]);

  const handleFiles = useCallback((files) => {
    [...files].forEach(f => {
      const reader = new FileReader();
      reader.onload = (e) => {
        onChange("moodboardImgs", prev => [...(prev || []), e.target.result]);
      };
      reader.readAsDataURL(f);
    });
  }, [onChange]);

  const onDrop = useCallback((e) => {
    e.preventDefault();
    handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  return (
    <div>
      <FieldGroup label="ستايل اللوجو المفضل">
        <div className="grid grid-cols-2 gap-3 mt-1">
          {LOGO_STYLES.map(s => (
            <StyleCard
              key={s.id}
              style={s}
              selected={data.logoStyle === s.id}
              onSelect={() => onChange("logoStyle", s.id)}
            />
          ))}
        </div>
      </FieldGroup>
      <FieldGroup label="ألوان البراند المفضلة" hint="اختر حتى 3 ألوان">
        <div className="flex flex-wrap gap-2.5 mt-1">
          {COLOR_PALETTE.map(col => (
            <ColorSwatch
              key={col}
              color={col}
              selected={data.brandColors.includes(col)}
              onToggle={() => toggleColor(col)}
            />
          ))}
        </div>
      </FieldGroup>
      <FieldGroup label="Moodboard — صور إلهامية">
        <div
          className="border border-dashed border-zinc-300 dark:border-zinc-600 rounded-2xl p-6 text-center cursor-pointer transition-all duration-200 bg-zinc-50 dark:bg-zinc-800/40 hover:border-violet-400 dark:hover:border-violet-500 hover:bg-violet-50/30 dark:hover:bg-violet-900/10"
          onClick={() => fileRef.current?.click()}
          onDrop={onDrop}
          onDragOver={e => e.preventDefault()}
        >
          <div className="w-10 h-10 rounded-full border border-zinc-200 dark:border-zinc-600 bg-white dark:bg-zinc-700 flex items-center justify-center mx-auto mb-2 text-zinc-400 dark:text-zinc-500">
            <UploadIcon />
          </div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">اسحب الصور هنا أو انقر للرفع</p>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">PNG, JPG حتى 5MB</p>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={e => handleFiles(e.target.files)}
          />
        </div>
        {data.moodboardImgs?.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {data.moodboardImgs.map((src, i) => (
              <img key={i} src={src} alt="" className="w-16 h-16 object-cover rounded-xl border border-zinc-200 dark:border-zinc-700" />
            ))}
          </div>
        )}
      </FieldGroup>
    </div>
  );
}

function Step4({ data, onChange }) {
  const toggleApp = useCallback((id) => {
    const cur = data.applications;
    if (cur.includes(id)) onChange("applications", cur.filter(a => a !== id));
    else onChange("applications", [...cur, id]);
  }, [data.applications, onChange]);

  return (
    <div>
      <FieldGroup label="التطبيقات المطلوبة">
        <div className="flex flex-col gap-2 mt-1">
          {APPLICATIONS.map(a => (
            <CheckItem
              key={a.id}
              item={a}
              checked={data.applications.includes(a.id)}
              onToggle={() => toggleApp(a.id)}
            />
          ))}
        </div>
      </FieldGroup>
      <FieldGroup label="ملاحظات إضافية">
        <input
          className={inputCls}
          type="text"
          placeholder="أي تفاصيل إضافية تريد مشاركتها؟"
          value={data.extraNotes || ""}
          onChange={e => onChange("extraNotes", e.target.value)}
        />
      </FieldGroup>
    </div>
  );
}

// ─── Success Screen ───────────────────────────────────────────────────────────
function SuccessScreen({ data, emailStatus }) {
  const appLabels = data.applications
    .map(id => APPLICATIONS.find(a => a.id === id)?.label)
    .filter(Boolean)
    .join("، ");

  return (
    <div className="text-center py-8 px-4">
      <div className="w-16 h-16 rounded-full bg-violet-100 dark:bg-violet-900/40 flex items-center justify-center mx-auto mb-5">
        <MailIcon />
      </div>
      <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
        تم استلام البريف 🎉
      </h2>
      <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed mb-4">
        شكراً {data.brandName ? <strong className="text-zinc-700 dark:text-zinc-300">{data.brandName}</strong> : "لك"}! سيقوم الفريق بمراجعة جميع التفاصيل والتواصل معك خلال 48 ساعة.
      </p>

      {/* Email status badge */}
      <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium mb-6 transition-all duration-300
        ${emailStatus === "sending"  ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400" : ""}
        ${emailStatus === "sent"     ? "bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 border border-green-200 dark:border-green-800" : ""}
        ${emailStatus === "error"    ? "bg-red-50 dark:bg-red-900/30 text-red-500 dark:text-red-400 border border-red-200 dark:border-red-800" : ""}
      `}>
        {emailStatus === "sending" && <><LoadingSpinner /> جاري إرسال الإيميل...</>}
        {emailStatus === "sent"    && <><svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="1.5,6 4.5,9 10.5,3"/></svg> تم إرسال البريف إلى {RECIPIENT_EMAIL}</>}
        {emailStatus === "error"   && <>⚠ فشل الإرسال — تحقق من إعدادات EmailJS</>}
      </div>

      <div className="bg-zinc-50 dark:bg-zinc-800/60 rounded-2xl border border-zinc-200 dark:border-zinc-700 p-4 text-right">
        {[
          ["البراند",       data.brandName || "—"],
          ["الجمهور",       data.targetAudience || "—"],
          ["الشعور العام",  data.moodWords.join("، ") || "—"],
          ["ستايل اللوجو",  data.logoStyle || "—"],
          ["التطبيقات",     appLabels || "—"],
          ["ملاحظات",       data.extraNotes || "—"],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between items-start py-2 border-b border-zinc-200 dark:border-zinc-700 last:border-0 gap-4">
            <span className="text-xs text-zinc-400 dark:text-zinc-500 shrink-0">{k}</span>
            <span className="text-xs font-medium text-zinc-800 dark:text-zinc-200 text-right break-words">{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Step metadata ────────────────────────────────────────────────────────────
const STEPS = [
  {
    tag: "الخطوة 1 من 4",
    title: "Brand Story",
    desc: "حدثنا عن هويتك — هذا هو الأساس الذي سيُبنى عليه كل شيء.",
    component: Step1,
  },
  {
    tag: "الخطوة 2 من 4",
    title: "Audience & Mood",
    desc: "من تستهدف؟ وما الشعور الذي تريد أن تتركه في نفوسهم؟",
    component: Step2,
  },
  {
    tag: "الخطوة 3 من 4",
    title: "Visual Style",
    desc: "ساعدنا نرسم الصورة البصرية في أذهاننا.",
    component: Step3,
  },
  {
    tag: "الخطوة 4 من 4",
    title: "Logistics",
    desc: "ما الذي تحتاجه فعلياً؟ حدد التطبيقات لنبدأ التخطيط.",
    component: Step4,
  },
];

const INITIAL_DATA = {
  brandName: "",
  brandStory: "",
  brandValues: "",
  targetAudience: "",
  moodWords: [],
  logoStyle: "",
  brandColors: [],
  moodboardImgs: [],
  applications: [],
  extraNotes: "",
};

// ─── Main Component ───────────────────────────────────────────────────────────
export default function EventBrandingBrief() {
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [data, setData] = useState(INITIAL_DATA);
  const [animating, setAnimating] = useState(false);
  const [direction, setDirection] = useState("forward");
  const [emailStatus, setEmailStatus] = useState("idle"); // idle | sending | sent | error

  const total = STEPS.length;
  const progress = submitted ? 100 : ((step + 1) / total) * 100;

  // Load EmailJS SDK once
  useEffect(() => {
    if (document.getElementById("emailjs-sdk")) {
      if (window.emailjs) window.emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
      return;
    }
    const script = document.createElement("script");
    script.id = "emailjs-sdk";
    script.src = "https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js";
    script.onload = () => window.emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
    document.head.appendChild(script);
  }, []);

  const sendEmail = useCallback(async (formData) => {
    setEmailStatus("sending");
    try {
      // Wait for SDK if not ready yet
      let attempts = 0;
      while (!window.emailjs && attempts < 20) {
        await new Promise(r => setTimeout(r, 200));
        attempts++;
      }
      if (!window.emailjs) throw new Error("EmailJS SDK not loaded");

      const appLabels = formData.applications
        .map(id => APPLICATIONS.find(a => a.id === id)?.label)
        .filter(Boolean)
        .join("، ");

      const templateParams = {
        to_email:        RECIPIENT_EMAIL,
        name:            formData.brandName      || "عميل جديد",
        email:           RECIPIENT_EMAIL,
        time:            new Date().toLocaleString("ar-EG"),
        message:         `بريف جديد من ${formData.brandName || "عميل"}`,
        brand_name:      formData.brandName      || "—",
        brand_story:     formData.brandStory     || "—",
        brand_values:    formData.brandValues    || "—",
        target_audience: formData.targetAudience || "—",
        mood_words:      formData.moodWords.join("، ") || "—",
        logo_style:      formData.logoStyle      || "—",
        brand_colors:    formData.brandColors.join("، ") || "—",
        applications:    appLabels               || "—",
        extra_notes:     formData.extraNotes     || "—",
        submitted_at:    new Date().toLocaleString("ar-EG"),
      };

      await window.emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        templateParams,
        { publicKey: EMAILJS_PUBLIC_KEY }
      );
      setEmailStatus("sent");
    } catch (err) {
      console.error("EmailJS error:", err);
      setEmailStatus("error");
    }
  }, []);

  const onChange = useCallback((key, value) => {
    setData(prev => ({
      ...prev,
      [key]: typeof value === "function" ? value(prev[key]) : value,
    }));
  }, []);

  const navigate = (dir) => {
    if (animating) return;
    setDirection(dir);
    setAnimating(true);
    setTimeout(() => {
      if (dir === "forward") {
        if (step === total - 1) {
          setData(current => {
            setSubmitted(true);
            sendEmail(current);
            return current;
          });
        } else {
          setStep(s => s + 1);
        }
      } else {
        setStep(s => s - 1);
      }
      setAnimating(false);
    }, 200);
  };

  const CurrentStep = submitted ? null : STEPS[step].component;

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-900 flex items-start justify-center px-4 py-10 transition-colors duration-300">
      <div className="w-full max-w-lg">

        {/* Progress bar */}
        <div className="h-[3px] bg-zinc-100 dark:bg-zinc-800 rounded-full mb-6 overflow-hidden">
          <div
            className="h-full bg-violet-500 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Step dots */}
        {!submitted && (
          <div className="flex gap-2 justify-center mb-8">
            {STEPS.map((_, i) => (
              <div
                key={i}
                className={`h-2 rounded-full transition-all duration-300
                  ${i === step
                    ? "w-6 bg-violet-500"
                    : i < step
                      ? "w-2 bg-violet-300 dark:bg-violet-700"
                      : "w-2 bg-zinc-200 dark:bg-zinc-700"
                  }`}
              />
            ))}
          </div>
        )}

        {/* Card */}
        <div
          className={`bg-white dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-3xl p-6 shadow-sm transition-all duration-200
            ${animating ? (direction === "forward" ? "opacity-0 translate-y-2" : "opacity-0 -translate-y-2") : "opacity-100 translate-y-0"}`}
          style={{ transform: animating ? (direction === "forward" ? "translateY(8px)" : "translateY(-8px)") : "translateY(0)" }}
        >
          {submitted ? (
            <SuccessScreen data={data} emailStatus={emailStatus} />
          ) : (
            <>
              <p className="text-[11px] font-bold tracking-widest text-violet-400 dark:text-violet-400 uppercase mb-1">
                {STEPS[step].tag}
              </p>
              <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 mb-1">
                {STEPS[step].title}
              </h1>
              <p className="text-sm text-zinc-400 dark:text-zinc-500 mb-6 leading-relaxed">
                {STEPS[step].desc}
              </p>

              <CurrentStep data={data} onChange={onChange} />

              {/* Buttons */}
              <div className="flex gap-3 mt-6">
                {step > 0 && (
                  <button
                    onClick={() => navigate("backward")}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-sm text-zinc-500 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-700/50 transition-all duration-200 cursor-pointer"
                  >
                    <ArrowLeft /> رجوع
                  </button>
                )}
                <button
                  onClick={() => navigate("forward")}
                  className="flex-[2] flex items-center justify-center gap-2 py-2.5 rounded-xl bg-violet-500 hover:bg-violet-600 active:scale-[0.98] text-white text-sm font-medium transition-all duration-200 cursor-pointer shadow-sm shadow-violet-200 dark:shadow-violet-900/30"
                >
                  {step === total - 1 ? "إرسال البريف" : "التالي"}
                  <ArrowRight />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
