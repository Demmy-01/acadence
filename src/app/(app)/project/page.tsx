import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requireOnboarded } from "@/lib/auth/dal";
import { getGuide } from "@/lib/guide";

/** "Project" in the dock: always opens the stage the student is working on now. */
async function GoToCurrentStage(): Promise<null> {
  const { user, academic } = await requireOnboarded();
  const guide = await getGuide(user.id, academic);
  if (guide.stage <= 1) redirect("/topic");
  if (guide.stage <= 3) redirect("/brief");
  redirect("/dashboard");
}

export default function ProjectPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-16 animate-pulse" aria-hidden="true">
          <div className="h-16 w-2/3 rounded-xl bg-[#E9E4D8]" />
        </div>
      }
    >
      <GoToCurrentStage />
    </Suspense>
  );
}
