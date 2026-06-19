export default function Footer() {
  return (
    <footer className="bg-white border-t border-zinc-200 py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-zinc-500 text-sm">
        <p>&copy; {new Date().getFullYear()} LorryBook. All rights reserved.</p>
      </div>
    </footer>
  );
}
