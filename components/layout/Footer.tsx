export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white mt-auto">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between text-xs text-slate-400">
        <span>ระบบประเมินสมรรถนะบุคลากร &copy; {new Date().getFullYear()}</span>
        <span className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block"></span>
          ระบบพร้อมใช้งาน
        </span>
      </div>
    </footer>
  );
}
