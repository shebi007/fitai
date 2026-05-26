interface ExerciseAnimationProps {
  exerciseName: string;
}

const ExerciseAnimation = ({ exerciseName }: ExerciseAnimationProps): JSX.Element => {
  const ytQuery = encodeURIComponent(`${exerciseName} exercise proper form tutorial`);
  const ytUrl = `https://www.youtube.com/results?search_query=${ytQuery}`;

  return (
    <a
      href={ytUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="mb-4 flex w-full items-center justify-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 py-2.5 text-sm font-bold text-rose-400 transition hover:bg-rose-500/20"
    >
      <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="currentColor">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
      Watch Tutorial on YouTube
    </a>
  );
};

export default ExerciseAnimation;
