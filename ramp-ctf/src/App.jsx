import { useEffect, useState } from "react";

// === PASTE THE EXTRACTED URL HERE ===
const FLAG_URL = "https://wgg522pwivhvi5gqsn675gth3q0otdja.lambda-url.us-east-1.on.aws/636172";

export default function App() {
  const [flag, setFlag] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [typed, setTyped] = useState("");     // revealed characters so far
  const [started, setStarted] = useState(false); // ensure animation runs once

  // 1) Fetch the flag using browser APIs (no external libs)
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const res = await fetch(FLAG_URL, {
          method: "GET",
          headers: { Accept: "text/plain" },
          cache: "no-cache",
        });
        const text = await res.text();
        if (!cancelled) {
          setFlag(String(text || "").trim());
          setIsLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setFlag("ERROR_LOADING_FLAG");
          setIsLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // 2) Typewriter: 500ms/char, starts after load, runs once
  useEffect(() => {
    if (isLoading || started || !flag) return;

    setStarted(true);
    setTyped("");

    let i = 0;
    const intervalId = setInterval(() => {
      i += 1;
      setTyped(flag.slice(0, i));
      if (i >= flag.length) clearInterval(intervalId);
    }, 500);

    return () => clearInterval(intervalId);
  }, [flag, isLoading, started]);

  // 3) UI
  if (isLoading) return <div>Loading...</div>;

  return (
    <ul>
      {[...typed].map((ch, idx) => (
        <li key={idx}>{ch}</li>
      ))}
    </ul>
  );
}

/*
==========================
 Bonus (Step 2 script)
==========================
const url = [...document.querySelectorAll(
  'section[data-id^="92"] article[data-class$="45"] div[data-tag*="78"] b.ref[value]'
)].map(el => el.getAttribute('value')).join('');
console.log(url);
*/
