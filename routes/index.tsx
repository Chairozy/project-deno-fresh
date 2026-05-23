import { useSignal } from "@preact/signals";
import { Head } from "fresh/runtime";
import { define } from "../utils.ts";
import Counter from "../islands/Counter.tsx";
import { db } from "../utils/db.ts";

export default define.page(async function Home(_ctx) {
  const count = useSignal(3);
  let userCount = 0;

  try {
    userCount = await db.user.count();
  } catch (e) {
    console.error("Database connection failed:", e);
  }

  return (
    <div class="px-4 py-8 mx-auto bg-base-200 min-h-screen">
      <Head>
        <title>Fresh + Prisma + daisyUI</title>
      </Head>
      <div class="max-w-screen-md mx-auto flex flex-col items-center justify-center gap-6 pt-10">
        <h1 class="text-4xl font-bold text-primary">Welcome to Fresh 2.3</h1>

        <div class="card w-96 bg-base-100 shadow-xl mt-6">
          <div class="card-body items-center text-center">
            <h2 class="card-title">Database Status</h2>
            <p>
              Total Users in PostgreSQL:{" "}
              <span class="font-bold text-secondary">{userCount}</span>
            </p>
            <div class="card-actions mt-4">
              <button type="button" class="btn btn-primary">
                daisyUI Button
              </button>
            </div>
          </div>
        </div>

        <div class="divider">Interactive Island</div>

        <Counter count={count} />
      </div>
    </div>
  );
});
