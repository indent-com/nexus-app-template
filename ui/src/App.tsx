import { useCall } from "@indent-com/nexus-sdk/react";
import {
  Banner,
  BannerContent,
  BannerDescription,
  Button,
  Card,
  Empty,
  Input,
  Skeleton,
} from "@indent-com/ui";
import { useState, type FormEvent } from "react";
import { addNote, notes } from "../../server/notes";

const time = (at: string) =>
  new Date(at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

export function App() {
  const reading = useCall(notes, {});

  return (
    <div className="min-h-screen bg-layer-0 font-sans text-base text-neutral-strong">
      <main className="mx-auto max-w-2xl px-6 py-12">
        <header className="mb-6">
          <h1 className="text-xl font-semibold">Notes</h1>
          <p className="mt-1 text-neutral-subtle">
            Stored in this app's own database
            {reading.at && <> · updated {time(reading.at)}</>}
          </p>
        </header>
        <NewNote />
        {reading.error && <ErrorBanner message={reading.error.message} />}
        {(reading.data !== undefined || !reading.error) && (
          <Card className="mt-6">
            {reading.data === undefined ? (
              <div className="space-y-3 p-5">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-5 w-1/2" />
                <Skeleton className="h-5 w-3/5" />
              </div>
            ) : reading.data.length === 0 ? (
              <Empty title="No notes yet" description="Write one above to save it." />
            ) : (
              <ul className="divide-y divide-neutral">
                {reading.data.map((note) => (
                  <li key={note.id} className="flex items-baseline justify-between gap-4 px-5 py-3">
                    <span className="min-w-0 break-words">{note.text}</span>
                    <span className="shrink-0 text-sm text-neutral-subtle">
                      {time(note.created_at)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        )}
      </main>
    </div>
  );
}

function NewNote() {
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(undefined);
    try {
      await addNote({ text });
      setText("");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : String(failure));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)}>
      <div className="flex gap-2">
        <Input
          aria-label="Note"
          className="flex-1"
          placeholder="Write a note"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <Button type="submit" variant="solid" loading={saving} disabled={text.trim() === ""}>
          Add
        </Button>
      </div>
      {error && <ErrorBanner message={error} />}
    </form>
  );
}

function ErrorBanner({ message }: { message: string }) {
  return (
    <Banner className="mt-4" role="alert" tone="danger" variant="callout">
      <BannerContent>
        <BannerDescription>{message}</BannerDescription>
      </BannerContent>
    </Banner>
  );
}
