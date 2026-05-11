function App() {
  return (
    <main className="min-h-screen bg-slate-100 px-6 py-16">
      <div className="mx-auto max-w-3xl rounded-2xl bg-white p-10 shadow-md">
        <h1 className="mb-4 text-4xl font-bold text-slate-900">
          Gym Ecommerce MERN App
        </h1>
        <p className="mb-6 text-slate-600">
          Frontend is ready with React + Tailwind CSS. Backend API is available
          at <code className="rounded bg-slate-200 px-2 py-1">/api/health</code>.
        </p>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
          Next step: add authentication, product listing, cart, and checkout
          APIs.
        </div>
      </div>
    </main>
  );
}

export default App;
