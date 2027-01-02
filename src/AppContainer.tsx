import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import type { IpuzData } from "./CrosswordData";
import App from "./App";
import Modal from "./Modal";
import { format } from "date-fns";

// Each puzzle has its own address, /yyyy-MM-dd, and the home page is the
// latest one. CloudFront serves the site at both (terraform/functions/pages.js).
const getAddressDate = () =>
  /^\/(\d{4}-\d{2}-\d{2})\/?$/.exec(window.location.pathname)?.[1] ?? "latest";

// Auth0 sends players back to the home page with these in the address.
const isLoginReturn = () => {
  const params = new URLSearchParams(window.location.search);
  return params.has("state") && (params.has("code") || params.has("error"));
};

export default function AppContainer() {
  const { isLoading } = useAuth0();
  // After a login, wait for the address of the puzzle the player was on.
  return isLoading && isLoginReturn() ? <div /> : <PuzzleLoader />;
}

function PuzzleLoader() {
  // A yyyy-MM-dd date, or "latest".
  const [date, setDate] = useState(getAddressDate);
  const [loaded, setLoaded] = useState<{
    date: string;
    ipuzData: IpuzData;
  } | null>(null);
  const [missingDate, setMissingDate] = useState<string | null>(null);

  useEffect(() => {
    const showAddress = () => {
      setMissingDate(null);
      setDate(getAddressDate());
    };
    window.addEventListener("popstate", showAddress);
    return () => window.removeEventListener("popstate", showAddress);
  }, []);

  const currentTitle = loaded?.ipuzData.title;
  const setPuzzleDate = useCallback(
    (newDate: Date) => {
      const dateString = format(newDate, "yyyy-MM-dd");
      // Already on screen: another history entry would make Back do nothing.
      if (dateString === currentTitle) {
        return;
      }
      window.history.pushState({}, "", `/${dateString}`);
      setMissingDate(null);
      setDate(dateString);
    },
    [currentTitle],
  );

  useEffect(() => {
    // Cancelled if the date changes before it arrives.
    const controller = new AbortController();
    fetch(`/crosswords/${date}.json`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Loading the puzzle failed: ${response.status}`);
        }
        return response.json();
      })
      .then((ipuzData: IpuzData) => setLoaded({ date, ipuzData }))
      .catch(() => {
        // An unknown date shows the latest puzzle instead, and says so.
        if (!controller.signal.aborted && date !== "latest") {
          window.history.replaceState({}, "", "/");
          setMissingDate(date);
          setDate("latest");
        }
      });
    return () => controller.abort();
  }, [date]);

  // The loading screen in index.html makes way for the first puzzle.
  const hasLoaded = loaded !== null;
  useLayoutEffect(() => {
    if (hasLoaded) {
      document.getElementById("loading")?.remove();
    }
  }, [hasLoaded]);

  if (loaded === null) {
    return <div />;
  }
  return (
    <>
      <App
        key={loaded.ipuzData.title}
        setPuzzleDate={setPuzzleDate}
        ipuzData={loaded.ipuzData}
      />
      {missingDate !== null && loaded.date === "latest" && (
        <Modal onHide={() => setMissingDate(null)}>
          <p>
            Couldn&rsquo;t open a puzzle for {missingDate}, so here&rsquo;s the
            latest one.
          </p>
        </Modal>
      )}
    </>
  );
}
