"use client";
import { useState } from "react";
import axios from "axios";
import "../lab5/tailwind.css";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;

export default function ConnectionStatus() {
  const [status, setStatus] = useState<object | null>(null);
  const [error, setError] = useState("");

  const readConnectionStatus = async () => {
    try {
      const response = await axios.get(`${HTTP_SERVER}/lab6/connection`);
      setStatus(response.data);
      setError("");
    } catch (e) {
      setStatus(null);
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div id="wd-connection-status">
      <h3 className="mb-4 mt-4 text-2xl font-semibold">MongoDB connection</h3>
      <p className="mb-4">
        Students set{" "}
        <code className="rounded bg-neutral-100 px-1 text-red-700">
          DATABASE_CONNECTION_STRING
        </code>{" "}
        on Express. This demo checks the server&apos;s database connection
        status.
      </p>
      <button
        type="button"
        id="wd-read-connection-status"
        className="rounded border border-blue-800 bg-blue-600 px-4 py-1.5 text-white"
        onClick={readConnectionStatus}
      >
        Read connection status
      </button>
      {status && (
        <pre id="wd-connection-status-json" className="mt-2">
          {JSON.stringify(status, null, 2)}
        </pre>
      )}
      {error && <p className="mt-2 text-red-600">{error}</p>}
      <hr className="mt-4" />
    </div>
  );
}
