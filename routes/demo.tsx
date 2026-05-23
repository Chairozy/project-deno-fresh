import BlocklyEditor from "../islands/Blockly.tsx";

export default function DemoPage() {
  return (
    <div class="min-h-screen bg-base-100 flex flex-col items-center pt-8 pb-16">
      <div class="w-full max-w-7xl mx-auto p-4 flex flex-col gap-6">
        <div class="prose max-w-none text-center lg:text-left">
          <h1 class="text-4xl font-extrabold mb-2">Blockly Integration Demo</h1>
          <p class="text-lg opacity-80">
            This page demonstrates the Blockly editor running inside a Deno
            Fresh island. You can drag and drop blocks, generate JavaScript
            code, and save/load your workspace state using local storage.
          </p>
        </div>

        {/* The island component */}
        <div class="bg-base-100 shadow-2xl rounded-2xl overflow-hidden border border-base-200">
          <BlocklyEditor />
        </div>
      </div>
    </div>
  );
}
