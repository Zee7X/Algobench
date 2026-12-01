import type { Metadata } from "next";
import { ReviewExercise } from "@/components/review/ReviewExercise";
import { EXERCISES } from "@/content/exercises";

export const metadata: Metadata = { title: "Latihan review kode" };

export default function Page() {
  return (
    <>
      <h1>Latihan review kode</h1>
      <p className="lead">Setiap potongan kode di bawah tampak benar dan lolos tes kecil, seperti kode yang sering dihasilkan AI. Temukan baris yang bermasalah dan jenis masalahnya.</p>
      {EXERCISES.map((ex, i) => (
        <ReviewExercise key={ex.id} ex={ex} index={i} />
      ))}
    </>
  );
}
