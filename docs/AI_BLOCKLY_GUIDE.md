# AI Agent Guide: Implementing Blockly in Deno Fresh

**Context:** This project uses the **Deno Fresh** framework with **Preact**. Deno Fresh performs Server-Side Rendering (SSR) and has specific module resolution rules.

## The Problem
Integrating client-side libraries like Blockly in Deno Fresh presents two major challenges:
1. **SSR Crashes:** Blockly attempts to access browser-specific globals (`window`, `document`) when the module is initialized. If imported at the top level of a file, this will cause the Deno server to crash during SSR or the build phase.
2. **Module Resolution Errors:** Using dynamic imports like `import("blockly")` or `import("npm:blockly")` often fails because Fresh struggles to resolve and bundle unbuilt CommonJS/UMD modules properly for the browser. 

## The Solution (How to implement Blockly here)
Whenever you are asked to implement, modify, or fix Blockly in this project, **YOU MUST** follow this pattern:

1. **Use an Island:** Blockly MUST be implemented inside an Island component (e.g., `islands/Blockly.tsx`) so it hydrates on the client side. File names for Islands should typically use PascalCase.
2. **No Top-Level Imports:** Do NOT use `import * as Blockly from "blockly"`.
3. **Bypass the Bundler via Script Injection:** Inject `<script>` tags dynamically inside a `useEffect` block to load the pre-built, minified UMD files (`blockly.min.js` and generators) from a CDN like Unpkg.
4. **Use Global Variables:** Extract Blockly from the `window` object once the scripts finish loading.

### Reference Code Snippet

Use the following reference code when building or fixing a Blockly component:

```tsx
import { useEffect, useRef } from "preact/hooks";

export default function BlocklyEditor() {
  const blocklyDiv = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<any>(null);
  const blocklyLib = useRef<any>(null);
  const jsGenLib = useRef<any>(null);

  useEffect(() => {
    let isMounted = true;
    
    // 1. Ensure this only runs in the browser
    if (typeof window !== "undefined") {
      
      // 2. Helper to inject scripts dynamically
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

      // 3. Load core blockly, then generators
      loadScript("https://unpkg.com/blockly/blockly.min.js")
        .then(() => loadScript("https://unpkg.com/blockly/javascript_compressed.js"))
        .then(() => {
          if (!isMounted) return;

          // 4. Access the globals provided by the UMD scripts
          const Blockly = (window as any).Blockly;
          const javascriptGenerator = (window as any).javascript?.javascriptGenerator || Blockly.JavaScript;
          
          blocklyLib.current = Blockly;
          jsGenLib.current = javascriptGenerator;

          // 5. Inject workspace
          if (blocklyDiv.current && !workspaceRef.current) {
            workspaceRef.current = Blockly.inject(blocklyDiv.current, {
              toolbox: { /* your toolbox definition */ },
            });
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

  return <div ref={blocklyDiv} class="w-full h-full" />;
}
```

### Key Takeaways for AI Agents
- **Do not try to fix `npm:blockly` resolution issues** by tweaking `deno.json` import maps or `package.json` exports. Stick to the CDN script injection method.
- **Generators** (like JavaScript, Python) have separate compressed files (e.g., `javascript_compressed.js`). They must be loaded **after** the core `blockly.min.js` script.
- **State Management:** Always use `useRef` to store the `workspaceRef`, `blocklyLib`, and `jsGenLib` to maintain access to them across component re-renders without causing infinite loops.
