import React, { useEffect, useMemo, useState } from "react";
import "./App.css";
import axios from "axios";
import ReactMarkdown from "react-markdown";

const API_URL = "http://localhost:3001";
const NEW_SESSION_ID = "new-session";

const createDraftSession = () => ({
  id: NEW_SESSION_ID,
  title: "New Chat",
  videoUrl: "",
  videoId: "",
  videoProcessed: false,
  messages: [],
});

function App() {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessions, setSessions] = useState([createDraftSession()]);
  const [activeSessionId, setActiveSessionId] = useState(NEW_SESSION_ID);

  useEffect(() => {
    const loadSessions = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/sessions`);
        const fetched = response.data?.sessions || [];

        if (!fetched.length) {
          return;
        }

        const mapped = fetched.map((session) => ({
          id: session.id,
          title: session.video_id ? `Video ${session.video_id}` : "Session",
          videoUrl: session.video_url || "",
          videoId: session.video_id || "",
          videoProcessed: true,
          messages: [
            {
              type: "system",
              text: `Loaded session ${session.id}`,
            },
          ],
        }));

        setSessions([createDraftSession(), ...mapped]);
      } catch (error) {
        console.error("Error loading sessions:", error);
      }
    };

    loadSessions();
  }, []);

  const activeSession = useMemo(
    () =>
      sessions.find((session) => session.id === activeSessionId) || sessions[0],
    [sessions, activeSessionId],
  );

  const updateActiveSession = (updater) => {
    setSessions((prevSessions) =>
      prevSessions.map((session) =>
        session.id === activeSessionId ? updater(session) : session,
      ),
    );
  };

  const handleNewSession = () => {
    const draft = createDraftSession();
    setSessions((prevSessions) => [
      draft,
      ...prevSessions.filter((s) => s.id !== NEW_SESSION_ID),
    ]);
    setActiveSessionId(NEW_SESSION_ID);
    setQuestion("");
  };

  // Function to process the video
  const handleProcessVideo = async () => {
    if (!activeSession?.videoUrl) {
      alert("Please enter a YouTube URL");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/api/process-video`, {
        videoUrl: activeSession.videoUrl,
      });
      const { sessionId, videoId, videoUrl } = response.data;

      setSessions((prevSessions) => {
        const withoutCurrent = prevSessions.filter(
          (s) => s.id !== activeSessionId,
        );
        const existing = withoutCurrent.find((s) => s.id === sessionId);

        const updatedSession = {
          id: sessionId,
          title: videoId ? `Video ${videoId}` : "Session",
          videoUrl: videoUrl || activeSession.videoUrl,
          videoId: videoId || "",
          videoProcessed: true,
          messages: [
            {
              type: "system",
              text: "Video processed successfully. You can now ask questions.",
            },
            ...(existing?.messages || []),
          ],
        };

        return [
          updatedSession,
          ...withoutCurrent.filter((s) => s.id !== sessionId),
        ];
      });
      setActiveSessionId(sessionId);
    } catch (error) {
      alert("Error processing video: " + error.message);
    }
    setLoading(false);
  };

  // Function to ask a question
  const handleAskQuestion = async (e) => {
    e.preventDefault();

    if (!question.trim()) return;
    if (!activeSession?.videoProcessed) {
      alert("Please process a video first!");
      return;
    }

    // Add user question to chat
    const newMessages = [
      ...(activeSession.messages || []),
      { type: "user", text: question },
    ];
    updateActiveSession((session) => ({ ...session, messages: newMessages }));
    setQuestion("");
    setLoading(true);

    try {
      const response = await axios.post(`${API_URL}/api/ask`, {
        question,
        videoUrl: activeSession.videoUrl,
      });

      // Add AI answer to chat
      updateActiveSession((session) => ({
        ...session,
        messages: [
          ...newMessages,
          { type: "assistant", text: response.data.answer },
        ],
      }));
    } catch (error) {
      updateActiveSession((session) => ({
        ...session,
        messages: [
          ...newMessages,
          { type: "error", text: "Error: " + error.message },
        ],
      }));
    }
    setLoading(false);
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>🎥 YouTube Video Chat</h1>
        <p>Ask questions about any YouTube video!</p>
      </header>

      <div className="container">
        <aside className="sessions-sidebar">
          <button className="new-chat-btn" onClick={handleNewSession}>
            + New Chat
          </button>
          <div className="sessions-list">
            {sessions.map((session) => (
              <button
                key={session.id}
                className={`session-item ${session.id === activeSessionId ? "active" : ""}`}
                onClick={() => setActiveSessionId(session.id)}
              >
                {session.title}
              </button>
            ))}
          </div>
        </aside>

        <div className="chat-main">
          {/* Video Input Section */}
          <div className="video-section">
            <input
              type="text"
              placeholder="Paste YouTube URL here..."
              value={activeSession?.videoUrl || ""}
              onChange={(e) =>
                updateActiveSession((session) => ({
                  ...session,
                  videoUrl: e.target.value,
                }))
              }
              className="video-input"
            />
            <button
              onClick={handleProcessVideo}
              disabled={loading || !activeSession?.videoUrl}
              className="process-btn"
            >
              {loading ? "Processing..." : "Process Video"}
            </button>
          </div>

          {/* Chat Section */}
          {activeSession?.videoProcessed && (
            <div className="chat-container">
              <div className="messages">
                {(activeSession.messages || []).map((msg, index) => (
                  <div key={index} className={`message ${msg.type}`}>
                    <strong>
                      {msg.type === "user"
                        ? "You: "
                        : msg.type === "assistant"
                          ? "AI: "
                          : ""}
                    </strong>
                    <ReactMarkdown>{msg.text}</ReactMarkdown>
                  </div>
                ))}
                {loading && (
                  <div className="message assistant">
                    <strong>AI: </strong>Thinking...
                  </div>
                )}
              </div>

              <form onSubmit={handleAskQuestion} className="input-form">
                <input
                  type="text"
                  placeholder="Ask a question about the video..."
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  disabled={loading}
                  className="question-input"
                />
                <button type="submit" disabled={loading} className="send-btn">
                  Send
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
