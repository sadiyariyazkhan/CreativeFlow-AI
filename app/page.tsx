
"use client";

import { useEffect, useRef, useState } from "react";

type Artifact = {
  url: string;
  content_type?: string;
  type?: string;
};

type Message = {
  role: "user" | "assistant";
  content: string;
  artifacts?: Artifact[];
  attachmentName?: string;
  attachmentUrl?: string;
  attachmentType?: string;
};

export default function Home() {
  // CreativeFlow AI states
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Demo login states
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingLogin, setCheckingLogin] = useState(true);
  const [loginId, setLoginId] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const objectUrls = useRef<string[]>([]);

  // Clean up attachment preview URLs
  useEffect(() => {
    return () => {
      objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  // Check existing login session
  useEffect(() => {
    fetch("/api/demo-login")
      .then((response) => response.json())
      .then((data) => {
        setAuthenticated(data.authenticated === true);
      })
      .catch(() => {
        setAuthenticated(false);
      })
      .finally(() => {
        setCheckingLogin(false);
      });
  }, []);

  // Handle demo login
  const handleLogin = async () => {
    setLoginError("");
    setLoginLoading(true);

    try {
      const response = await fetch("/api/demo-login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          loginId,
          password: loginPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Login failed.");
      }

      setAuthenticated(true);
      setLoginPassword("");
    } catch (error) {
      setLoginError(
        error instanceof Error
          ? error.message
          : "Unable to log in."
      );
    } finally {
      setLoginLoading(false);
    }
  };

  // Handle sending creative prompts
  const handleSend = async () => {
    if ((!prompt.trim() && !selectedFile) || loading) return;

    const userMessage =
      prompt.trim() || "Please process this attachment.";

    const fileToSend = selectedFile;
    const attachmentPreview = previewUrl;

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: userMessage,
        attachmentName: fileToSend?.name,
        attachmentUrl: attachmentPreview || undefined,
        attachmentType: fileToSend?.type,
      },
    ]);

    setPrompt("");
    setSelectedFile(null);
    setPreviewUrl(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    setLoading(true);

    try {
      const formData = new FormData();

      formData.append("prompt", userMessage);

      if (conversationId) {
        formData.append("conversationId", conversationId);
      }

      if (fileToSend) {
        formData.append("file", fileToSend);
      }

      const response = await fetch("/api/chat", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      setConversationId(data.conversationId || null);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            data.response ||
            "Your creative request was processed.",
          artifacts: data.artifacts || [],
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            error instanceof Error
              ? error.message
              : "Unable to connect to CreativeFlow AI.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Remove selected attachment
  const handleRemoveFile = () => {
    setSelectedFile(null);
    setPreviewUrl(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Start a new creation
  const handleNewCreation = () => {
    setMessages([]);
    setPrompt("");
    setConversationId(null);
    handleRemoveFile();
  };

  // Handle file selection
  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0] || null;

    setSelectedFile(file);

    if (file) {
      const url = URL.createObjectURL(file);
      objectUrls.current.push(url);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }
  };

  // Show loading screen while checking login
  if (checkingLogin) {
    return (
      <main className="min-h-screen bg-[#0b0b12] text-white flex items-center justify-center">
        <p className="text-purple-300">
          Checking login...
        </p>
      </main>
    );
  }

  // Show login screen if user is not authenticated
  if (!authenticated) {
    return (
      <main className="min-h-screen bg-[#0b0b12] text-white flex items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#15151f] p-8 shadow-xl">
          <h1 className="text-3xl font-bold text-purple-400 text-center">
            CreativeFlow AI
          </h1>

          <p className="mt-3 text-center text-gray-400">
            Sign in to your creative workspace
          </p>

          <form
            className="mt-8 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              handleLogin();
            }}
          >
            <input
              type="text"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              placeholder="Login ID"
              autoComplete="username"
              required
              className="w-full rounded-lg border border-white/10 bg-[#0b0b12] p-3 text-white outline-none"
            />

            <input
              type="password"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              placeholder="Password"
              autoComplete="current-password"
              required
              className="w-full rounded-lg border border-white/10 bg-[#0b0b12] p-3 text-white outline-none"
            />

            {loginError && (
              <p className="text-sm text-red-400">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full rounded-lg bg-purple-600 p-3 font-medium hover:bg-purple-700 disabled:opacity-50"
            >
              {loginLoading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-gray-500">
            Powered by CreativeFlow AI
          </p>
        </div>
      </main>
    );
  }

  // Main CreativeFlow AI interface
  return (
    <main className="h-screen overflow-hidden bg-[#0b0b12] text-white flex">

      {/* Sidebar */}
      <aside className="w-64 shrink-0 border-r border-white/10 p-6 hidden md:flex flex-col">
        <h1 className="text-2xl font-bold text-purple-400">
          CreativeFlow AI
        </h1>

        <button
          onClick={handleNewCreation}
          className="mt-10 rounded-xl bg-purple-600 px-4 py-3 text-left hover:bg-purple-700"
        >
          + New Creation
        </button>

        <p className="mt-8 text-sm text-gray-400">
          Your creative workspace
        </p>

        <p className="mt-auto text-xs text-gray-500">
          Powered by fal AI
        </p>
      </aside>

      {/* Main Chat */}
      <section className="flex min-w-0 flex-1 flex-col items-center px-4 md:px-6 py-3">

        <div className="flex h-full min-h-0 w-full max-w-4xl flex-col">

          {/* Header */}
          <header className="shrink-0 text-center py-3">
            <p className="text-xs text-purple-400 font-medium">
              YOUR AI CREATIVE STUDIO
            </p>

            <h2 className="mt-2 text-2xl md:text-3xl font-bold">
              Imagine it. Create it.
            </h2>

            <p className="mt-2 text-sm text-gray-400">
              Turn your ideas into stunning images and videos with AI.
            </p>
          </header>

          {/* Messages */}
          <div className="flex-1 min-h-0 overflow-y-auto space-y-5 py-4">

            {messages.length === 0 && (
              <div className="text-center mt-12">
                <h3 className="text-lg font-semibold">
                  Start your creative journey
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Describe an image or video you want to create.
                </p>
              </div>
            )}

            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${
                  message.role === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[90%] md:max-w-[80%] rounded-2xl px-4 py-3 ${
                    message.role === "user"
                      ? "bg-purple-600"
                      : "bg-[#1b1b28] border border-white/10"
                  }`}
                >
                  <p className="text-xs text-purple-200 mb-2">
                    {message.role === "user"
                      ? "You"
                      : "CreativeFlow AI"}
                  </p>

                  <p className="text-sm leading-6 whitespace-pre-wrap">
                    {message.content}
                  </p>

                  {/* Uploaded Attachment */}
                  {message.attachmentName && (
                    <div className="mt-3">
                      <p className="text-xs text-purple-200">
                        📎 {message.attachmentName}
                      </p>

                      {message.attachmentUrl && (
                        <div className="mt-2">
                          {message.attachmentType?.startsWith("video/") ? (
                            <video
                              src={message.attachmentUrl}
                              controls
                              className="max-h-48 w-auto rounded-xl"
                            />
                          ) : (
                            <img
                              src={message.attachmentUrl}
                              alt="Uploaded attachment"
                              className="max-h-48 w-auto rounded-xl"
                            />
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Generated Artifacts */}
                  {message.artifacts?.map(
                    (artifact, artifactIndex) => {
                      const isVideo =
                        artifact.content_type?.startsWith("video/") ||
                        artifact.type === "video";

                      return (
                        <div
                          key={artifactIndex}
                          className="mt-3"
                        >
                          {isVideo ? (
                            <video
                              src={artifact.url}
                              controls
                              className="max-h-[480px] max-w-full rounded-xl"
                            />
                          ) : (
                            <img
                              src={artifact.url}
                              alt="Generated creative"
                              className="max-h-[480px] max-w-full rounded-xl object-contain"
                            />
                          )}
                        </div>
                      );
                    }
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="text-sm text-purple-300 animate-pulse">
                CreativeFlow AI is thinking...
              </div>
            )}
          </div>

          {/* Prompt and Upload Area */}
          <div className="shrink-0 rounded-2xl border border-white/10 bg-[#15151f] p-3 shadow-lg">

            {/* Selected File Preview */}
            {selectedFile && (
              <div className="mb-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-purple-300 truncate">
                    Attached: {selectedFile.name}
                  </p>

                  <button
                    onClick={handleRemoveFile}
                    className="ml-3 text-xs text-red-400 hover:text-red-300"
                  >
                    Remove
                  </button>
                </div>

                {previewUrl && (
                  <div className="mt-2">
                    {selectedFile.type.startsWith("video/") ? (
                      <video
                        src={previewUrl}
                        controls
                        className="max-h-24 w-auto rounded-lg"
                      />
                    ) : (
                      <img
                        src={previewUrl}
                        alt="Selected image preview"
                        className="max-h-24 w-auto rounded-lg"
                      />
                    )}
                  </div>
                )}
              </div>
            )}

            <label className="text-xs text-gray-300">
              Describe what you want to create
            </label>

            {/* File Upload */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              onChange={handleFileChange}
              className="mt-2 block w-full text-xs text-gray-300"
            />

            {/* Prompt */}
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Describe your creative idea..."
              className="mt-2 h-16 w-full resize-none rounded-lg bg-transparent px-1 py-2 text-sm text-white outline-none placeholder:text-gray-500"
            />

            {/* Send Button */}
            <div className="mt-1 flex items-center justify-between">
              <span className="text-xs text-gray-500">
                Enter to send · Shift + Enter for new line
              </span>

              <button
                onClick={handleSend}
                disabled={(!prompt.trim() && !selectedFile) || loading}
                className="rounded-lg bg-purple-600 px-5 py-2 text-sm font-medium hover:bg-purple-700 disabled:opacity-40"
              >
                {loading ? "Processing..." : "Send →"}
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
