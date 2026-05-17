import { useEffect, useRef, useState } from "react";
import Quill from "quill";
import "quill/dist/quill.snow.css";

interface QuillEditorProps {
    value: string;
    onChange: (content: string) => void;
    label?: string;
}

export default function QuillEditor({
                                        value,
                                        onChange,
                                        label = "Content"
                                    }: QuillEditorProps) {

    const editorRef = useRef<HTMLDivElement | null>(null);
    const quillRef = useRef<Quill | null>(null);
    // When true, pasting will insert the clipboard text as-is (plain text / raw HTML code)
    const [pasteAsCode, setPasteAsCode] = useState(false);
    const pasteAsCodeRef = useRef(pasteAsCode);

    // Keep ref in sync so the event listener always reads the latest value
    useEffect(() => {
        pasteAsCodeRef.current = pasteAsCode;
    }, [pasteAsCode]);

    useEffect(() => {
        if (editorRef.current && !quillRef.current) {

            quillRef.current = new Quill(editorRef.current, {
                theme: "snow",
                placeholder: "Write something...",
                modules: {
                    toolbar: [
                        [{ header: [1, 2, 3, false] }],
                        ["bold", "italic", "underline", "strike"],
                        [{ list: "ordered" }, { list: "bullet" }],
                        ["link", "image"],
                        ["clean"]
                    ]
                }
            });

            // Custom paste handler — intercepts paste when "Paste as Code" is active
            quillRef.current.root.addEventListener("paste", (e: ClipboardEvent) => {
                if (!pasteAsCodeRef.current) return; // normal Quill paste

                e.preventDefault();
                const text = e.clipboardData?.getData("text/plain") ?? "";
                if (!text) return;

                const quill = quillRef.current!;
                const range = quill.getSelection(true);
                const index = range ? range.index : quill.getLength();
                quill.insertText(index, text, "user");
                quill.setSelection(index + text.length, 0, "silent");
            });

            quillRef.current.on("text-change", () => {
                if (pasteAsCodeRef.current) {
                    // Plain-text mode: report raw text, no HTML wrappers
                    const text = (quillRef.current?.getText() ?? "").replace(/\n$/, "");
                    onChange(text);
                } else {
                    const html =
                        editorRef.current
                            ?.querySelector(".ql-editor")
                            ?.innerHTML || "";
                    onChange(html);
                }
            });
        }

        // Sync external value
        if (quillRef.current && value !== undefined) {
            if (pasteAsCodeRef.current) {
                // Compare against plain text to avoid overwriting mid-edit
                const currentText = (quillRef.current.getText() ?? "").replace(/\n$/, "");
                if (currentText !== value) {
                    quillRef.current.setText(value);
                }
            } else {
                const editor = editorRef.current?.querySelector(".ql-editor");
                if (editor && editor.innerHTML !== value) {
                    editor.innerHTML = value;
                }
            }
        }

    }, [value, onChange]);

    return (
        <div className="w-full">
            {/* Label + Paste-mode toggle row */}
            <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-700">
                    {label}
                </label>

                <button
                    type="button"
                    onClick={() => setPasteAsCode(prev => !prev)}
                    title={pasteAsCode
                        ? "Currently pasting as plain text — click to switch to Rich HTML paste"
                        : "Currently pasting as Rich HTML — click to switch to plain text paste"}
                    className={`flex items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-semibold transition-colors
                        ${pasteAsCode
                            ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                            : "border-gray-300 bg-white text-gray-500 hover:border-gray-400"
                        }`}
                >
                    {/* inline code icon */}
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none"
                         stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="16 18 22 12 16 6" />
                        <polyline points="8 6 2 12 8 18" />
                    </svg>
                    {pasteAsCode ? "Paste: Plain Text" : "Paste: Rich HTML"}
                </button>
            </div>

            {/* Editor Container */}
            <div className="
                w-full
                bg-white
                border border-gray-300
                rounded-xl
                shadow-sm
                overflow-hidden
                focus-within:ring-2
                focus-within:ring-blue-500
                focus-within:border-blue-500
                transition
            ">

                {/* Toolbar override styling */}
                <div className="
                    [&_.ql-toolbar]:border-0
                    [&_.ql-toolbar]:border-b
                    [&_.ql-toolbar]:bg-gray-50
                    [&_.ql-toolbar]:rounded-t-xl
                " />

                {/* Editor */}
                <div
                    ref={editorRef}
                    className="
                        min-h-[200px]
                        sm:min-h-[250px]
                        md:min-h-[300px]
                        max-h-[500px]
                        overflow-y-auto
                        text-sm
                    "
                />
            </div>

            {/* Helper text */}
            <p className="mt-1 text-xs text-gray-500">
                {pasteAsCode
                    ? "⌨ Paste mode: Plain Text — pasted content is inserted as raw text (HTML tags are not rendered)."
                    : "Paste mode: Rich HTML — pasted content is rendered. Toggle the button above to paste raw code instead."}
            </p>
        </div>
    );
}
