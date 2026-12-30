const GOOGLE_BOOKS_API_URL = "https://www.googleapis.com/books/v1/volumes";

export interface GoogleBookResult {
  googleBooksId: string;
  title: string;
  authors: string[];
  pageCount: number | null;
  coverUrl: string | null;
  publishedYear: number | null;
  isbn: string | null;
  description: string | null;
}

interface GoogleBooksApiVolume {
  id: string;
  volumeInfo: {
    title: string;
    authors?: string[];
    pageCount?: number;
    publishedDate?: string;
    description?: string;
    imageLinks?: { thumbnail?: string; smallThumbnail?: string };
    industryIdentifiers?: { type: string; identifier: string }[];
  };
}

function toHttps(url: string | undefined): string | null {
  if (!url) return null;
  return url.replace(/^http:\/\//, "https://");
}

function extractIsbn(identifiers: GoogleBooksApiVolume["volumeInfo"]["industryIdentifiers"]): string | null {
  if (!identifiers) return null;
  const isbn13 = identifiers.find((i) => i.type === "ISBN_13");
  const isbn10 = identifiers.find((i) => i.type === "ISBN_10");
  return isbn13?.identifier ?? isbn10?.identifier ?? null;
}

function mapVolume(volume: GoogleBooksApiVolume): GoogleBookResult {
  const { volumeInfo } = volume;
  const publishedYear = volumeInfo.publishedDate
    ? parseInt(volumeInfo.publishedDate.slice(0, 4), 10)
    : null;

  return {
    googleBooksId: volume.id,
    title: volumeInfo.title,
    authors: volumeInfo.authors ?? [],
    pageCount: volumeInfo.pageCount ?? null,
    coverUrl: toHttps(volumeInfo.imageLinks?.thumbnail ?? volumeInfo.imageLinks?.smallThumbnail),
    publishedYear: Number.isNaN(publishedYear) ? null : publishedYear,
    isbn: extractIsbn(volumeInfo.industryIdentifiers),
    description: volumeInfo.description ?? null,
  };
}

// Ruft die Google Books API direkt aus dem Browser auf (kein eigener Server
// nötig). Der API-Key ist in der Google Cloud Console per HTTP-Referrer auf
// die eigene Domain beschränkt, daher unbedenklich im Client sichtbar.
export async function searchBooks(query: string, maxResults = 20): Promise<GoogleBookResult[]> {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_BOOKS_API_KEY;
  const params = new URLSearchParams({
    q: query,
    maxResults: String(maxResults),
    printType: "books",
  });
  if (apiKey) params.set("key", apiKey);

  const response = await fetch(`${GOOGLE_BOOKS_API_URL}?${params.toString()}`);
  if (!response.ok) {
    throw new Error(`Google Books API Fehler: ${response.status}`);
  }

  const data: { items?: GoogleBooksApiVolume[] } = await response.json();
  return (data.items ?? []).map(mapVolume);
}
