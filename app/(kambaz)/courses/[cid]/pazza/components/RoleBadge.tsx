export default function RoleBadge({ role }: { role: "student" | "instructor" }) {
  return role === "instructor" ? (
    <span className="rounded bg-yellow-400 px-1.5 text-xs font-semibold text-black">Instr</span>
  ) : (
    <span className="rounded bg-neutral-300 px-1.5 text-xs font-semibold text-black">Student</span>
  );
}
