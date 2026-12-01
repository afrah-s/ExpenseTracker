# Auto‑Update API Documentation Rule

> **Purpose**: Ensure the `api_documentation.md` artifact stays in sync with the source code whenever API endpoints or controllers are added, modified, or removed.
>
> **Scope**: Files under the `backend/src/modules/**` directory that define routes/controllers (e.g., `.controller.ts`, `.router.ts`, `.service.ts`).
>
> **Trigger**:
> - Any **save** operation (`replace_file_content` or `multi_replace_file_content`) on files matching the glob pattern `backend/src/modules/**/*.ts`.
>
> **Action**:
> 1. Run the documentation generation script (the same logic used to create `api_documentation.md`).
>    ```bash
>    node scripts/generate_api_doc.js
>    ```
>    *If the script does not exist, create it at `backend/scripts/generate_api_doc.js` and ensure it imports the controller files, extracts route metadata, and writes to the artifact path `api_documentation.md`.*
> 2. Overwrite the existing `api_documentation.md` artifact with the freshly generated content.
>
> **Implementation Notes**:
> - The rule is placed under the workspace’s customization directory so Antigravity automatically watches for the defined file pattern.
> - Use the built‑in `run_command` tool inside the rule to execute the script.
> - The rule must be idempotent; running it multiple times without source changes will produce identical output.
>
> **Example Rule Definition (Antigravity syntax)**:
>
> ```yaml
> name: auto_update_api_doc
> description: Regenerate API docs after any controller change
> watches:
>   - path: "backend/src/modules/**/*.ts"
>     events: ["file_saved"]
> actions:
>   - type: run_command
>     command: "node scripts/generate_api_doc.js"
>     cwd: "backend"
> ```
>
> **Next Steps**:
> - Add the script `backend/scripts/generate_api_doc.js` if it does not already exist.
> - Commit this rule file so the IDE picks it up automatically.
