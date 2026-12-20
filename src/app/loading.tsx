export default function Loading() {
  return (
    <div className="max-w-[1120px] mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="h-56 rounded-3xl bg-[#E2E8FB]/60" />
      <div className="h-24 rounded-2xl bg-white border border-[#0A0D16]/8" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="h-64 rounded-2xl bg-white border border-[#0A0D16]/8" />
        <div className="h-64 rounded-2xl bg-white border border-[#0A0D16]/8" />
      </div>
    </div>
  );
}
