import { useEffect, useRef, useState } from "react";

// Paste the extracted URL (must return a single English word in plain text)
const FLAG_URL = "https://wgg522pwivhvi5gqsn675gth3q0otdja.lambda-url.us-east-1.on.aws/636172";

export default function App() {
  const [flag, setFlag] = useState("");
  const [typed, setTyped] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // Refs to prevent double work in React 18 StrictMode (dev)
  const fetchStarted = useRef(false);
  const typingStarted = useRef(false);
  const intervalIdRef = useRef(null);

  // 1) Fetch the flag (once)
  useEffect(() => {
    if (fetchStarted.current) return; // guard double-invoke
    fetchStarted.current = true;

    const ac = new AbortController();
    (async () => {
      try {
        const res = await fetch(FLAG_URL, { signal: ac.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const text = (await res.text()).trim();
        setFlag(text);
      } catch (err) {
        console.error("Fetch error:", err);
        setFlag("ERROR_LOADING_FLAG");
      } finally {
        setIsLoading(false);
      }
    })();

    return () => ac.abort();
  }, []);

  // 2) Typewriter: 500ms per char, start after load, run once
  useEffect(() => {
    if (isLoading) return;
    if (!flag) return;
    if (typingStarted.current) return; // ensure once

    typingStarted.current = true;
    setTyped("");
    let i = 0;

    intervalIdRef.current = setInterval(() => {
      i += 1;
      setTyped(flag.slice(0, i));
      if (i >= flag.length) {
        clearInterval(intervalIdRef.current);
        intervalIdRef.current = null;
      }
    }, 500);

    return () => {
      if (intervalIdRef.current) clearInterval(intervalIdRef.current);
    };
  }, [flag, isLoading]);

  // UI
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
Bonus (script used on the challenge page to extract the URL):

const url = [...document.querySelectorAll(
  'section[data-id^="92"] article[data-class$="45"] div[data-tag*="78"] b.ref[value]'
)].map(el => el.getAttribute('value')).join('');
console.log(url);
*/
