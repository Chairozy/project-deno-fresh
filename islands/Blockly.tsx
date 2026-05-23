import { useEffect, useRef, useState } from "preact/hooks";

const TOOLBOX = {
  kind: "categoryToolbox",
  contents: [
    {
      kind: "category",
      name: "Logic",
      colour: "%{BKY_LOGIC_HUE}",
      contents: [
        { kind: "block", type: "controls_if" },
        { kind: "block", type: "logic_compare" },
        { kind: "block", type: "logic_operation" },
        { kind: "block", type: "logic_boolean" },
      ],
    },
    {
      kind: "category",
      name: "Loops",
      colour: "%{BKY_LOOPS_HUE}",
      contents: [
        { kind: "block", type: "controls_repeat_ext" },
        { kind: "block", type: "controls_whileUntil" },
      ],
    },
    {
      kind: "category",
      name: "Math",
      colour: "%{BKY_MATH_HUE}",
      contents: [
        { kind: "block", type: "math_number" },
        { kind: "block", type: "math_arithmetic" },
      ],
    },
    {
      kind: "category",
      name: "Text",
      colour: "%{BKY_TEXTS_HUE}",
      contents: [
        { kind: "block", type: "text" },
        { kind: "block", type: "text_print" },
      ],
    },
    {
      kind: "category",
      name: "Variables",
      colour: "%{BKY_VARIABLES_HUE}",
      custom: "VARIABLE",
    },
    {
      kind: "category",
      name: "Functions",
      colour: "%{BKY_PROCEDURES_HUE}",
      custom: "PROCEDURE",
    },
  ],
};

const LOCAL_STORAGE_KEY = "blocklyWorkspaceData";

export default function BlocklyEditor() {
  const blocklyDiv = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<any>(null);
  const [previewCode, setPreviewCode] = useState("");
  const [notification, setNotification] = useState("");
  const blocklyLib = useRef<any>(null);
  const jsGenLib = useRef<any>(null);

  useEffect(() => {
    let isMounted = true;
    
    // In Deno Fresh, we must prevent top-level client-only library imports.
    // To use the pre-built library, we dynamically inject the minified script.
    if (typeof window !== "undefined") {
      const loadScript = (src: string) => {
        return new Promise<void>((resolve, reject) => {
          if (document.querySelector(`script[src="${src}"]`)) {
             resolve(); return;
          }
          const script = document.createElement("script");
          script.src = src;
          script.onload = () => resolve();
          script.onerror = reject;
          document.head.appendChild(script);
        });
      };

      loadScript("https://unpkg.com/blockly/blockly.min.js")
        .then(() => loadScript("https://unpkg.com/blockly/javascript_compressed.js"))
        .then(() => {
          if (!isMounted) return;

          // Access global variables provided by the minified scripts
          const Blockly = (window as any).Blockly;
          const javascriptGenerator = (window as any).javascript?.javascriptGenerator || Blockly.JavaScript;
          
          blocklyLib.current = Blockly;
          jsGenLib.current = javascriptGenerator;

          if (blocklyDiv.current && !workspaceRef.current) {
            workspaceRef.current = Blockly.inject(blocklyDiv.current, {
              toolbox: TOOLBOX,
              grid: {
                spacing: 20,
                length: 3,
                colour: "#ccc",
                snap: true,
              },
              trashcan: true,
            });

            // Attempt to load from local storage initially
            const savedData = localStorage.getItem(LOCAL_STORAGE_KEY);
            if (savedData) {
              try {
                const json = JSON.parse(savedData);
                Blockly.serialization.workspaces.load(json, workspaceRef.current);
              } catch (e) {
                console.error("Failed to load blockly state", e);
              }
            }
          }
        })
        .catch(e => console.error("Failed to load blockly scripts", e));
    }

    return () => {
      isMounted = false;
      if (workspaceRef.current) {
        workspaceRef.current.dispose();
        workspaceRef.current = null;
      }
    };
  }, []);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(""), 3000);
  };

  const handleSave = () => {
    if (workspaceRef.current && blocklyLib.current) {
      const state = blocklyLib.current.serialization.workspaces.save(workspaceRef.current);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
      showNotification("Blocks saved successfully!");
    }
  };

  const handleLoad = () => {
    if (workspaceRef.current && blocklyLib.current) {
      const savedData = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (savedData) {
        try {
          const json = JSON.parse(savedData);
          workspaceRef.current.clear();
          blocklyLib.current.serialization.workspaces.load(json, workspaceRef.current);
          showNotification("Blocks loaded!");
        } catch (e) {
          console.error(e);
          showNotification("Failed to load blocks.");
        }
      } else {
        showNotification("No saved blocks found.");
      }
    }
  };

  const handleReset = () => {
    if (workspaceRef.current) {
      if (confirm("Are you sure you want to clear all blocks?")) {
        workspaceRef.current.clear();
        setPreviewCode("");
        showNotification("Workspace cleared.");
      }
    }
  };

  const handlePreviewCode = () => {
    if (workspaceRef.current && jsGenLib.current) {
      try {
        const code = jsGenLib.current.workspaceToCode(workspaceRef.current);
        setPreviewCode(code);
      } catch (e) {
        console.error(e);
        showNotification("Failed to generate code.");
      }
    }
  };

  return (
    <div class="flex flex-col gap-4 w-full h-full p-4">
      <div class="flex flex-col md:flex-row justify-between items-center bg-base-200 p-4 rounded-lg shadow gap-4">
        <h2 class="text-xl font-bold">Blockly Editor</h2>
        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            class="btn btn-sm btn-primary"
            onClick={handleSave}
          >
            Save
          </button>
          <button
            type="button"
            class="btn btn-sm btn-secondary"
            onClick={handleLoad}
          >
            Load
          </button>
          <button
            type="button"
            class="btn btn-sm btn-error"
            onClick={handleReset}
          >
            Reset
          </button>
          <button
            type="button"
            class="btn btn-sm btn-accent"
            onClick={handlePreviewCode}
          >
            Preview Code
          </button>
        </div>
      </div>

      {notification && (
        <div class="toast toast-top toast-end z-50">
          <div class="alert alert-success">
            <span>{notification}</span>
          </div>
        </div>
      )}

      <div class="flex flex-col lg:flex-row gap-4 h-[600px]">
        <div
          ref={blocklyDiv}
          class="flex-1 h-full border border-base-300 rounded-lg shadow-inner overflow-hidden relative"
        />

        {previewCode !== null && (
          <div class="w-full lg:w-1/3 h-full flex flex-col gap-2">
            <h3 class="font-bold text-lg">Generated JavaScript:</h3>
            <pre class="flex-1 bg-neutral text-neutral-content p-4 rounded-lg overflow-auto shadow-inner text-sm font-mono whitespace-pre-wrap">
              {previewCode || "// Click 'Preview Code' to generate JavaScript"}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
