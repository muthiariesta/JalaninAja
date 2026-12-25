import https from "https";

export interface FetchJsonOptions {
  timeoutMs?: number;
  headers?: Record<string, string>;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function fetchHttpsOnce(url: string, options: FetchJsonOptions = {}): Promise<unknown> {
  const { timeoutMs = 12000, headers = {} } = options;

  return new Promise((resolve, reject) => {
    const req = https.get(
      url,
      {
        family: 4,
        timeout: timeoutMs,
        headers: {
          "Accept": "application/json, text/xml, application/xml, text/plain;q=0.9, */*;q=0.8",
          "User-Agent": "JalaninAja/1.0 student-project contact@example.com",
          ...headers,
        },
      },
      (res) => {
        let data = "";

        res.on("data", (chunk) => {
          data += chunk;
        });

        res.on("end", () => {
          const status = res.statusCode || 500;
          if (status < 200 || status >= 300) {
            reject(new Error(`Request failed with status ${status}`));
            return;
          }

          const contentType = res.headers["content-type"] || "";
          if (contentType.toString().includes("json") || data.trim().startsWith("{") || data.trim().startsWith("[")) {
            try {
              resolve(JSON.parse(data));
            } catch (error) {
              reject(error);
            }
            return;
          }

          resolve(data);
        });
      }
    );

    req.on("timeout", () => {
      req.destroy(new Error("Request timeout"));
    });

    req.on("error", reject);
  });
}

export async function fetchHttps(url: string, options: FetchJsonOptions = {}): Promise<unknown> {
  try {
    return await fetchHttpsOnce(url, options);
  } catch (error) {
    const code = typeof error === "object" && error && "code" in error ? String((error as { code?: unknown }).code) : "";
    if (code === "EAI_AGAIN" || code === "ENOTFOUND" || code === "ETIMEDOUT") {
      await sleep(800);
      return fetchHttpsOnce(url, options);
    }
    throw error;
  }
}

export function stripXml(value: string): string {
  return value
    .replace(/<!\[CDATA\[/g, "")
    .replace(/\]\]>/g, "")
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}
