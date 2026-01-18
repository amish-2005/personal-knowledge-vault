'use client';

import { signOut, useSession } from 'next-auth/react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string;
}

export default function Dashboard() {
  const router = useRouter();
  const { data: session, status } = useSession();
  
  const [notes, setNotes] = useState<Note[]>([]);
  const [searchQuery, setSearchQuery] = useState(''); // <--- NEW STATE
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login');
    else if (status === 'authenticated') fetchNotes();
  }, [status, router]);

  const fetchNotes = async () => {
    try {
      const res = await fetch('/api/notes');
      if (res.ok) setNotes(await res.json());
    } catch (error) { console.error('Failed to fetch'); } 
    finally { setLoading(false); }
  };

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content }),
      });
      if (res.ok) {
        await fetchNotes();
        setIsModalOpen(false);
        setTitle(''); setContent('');
      }
    } catch (error) { alert('Failed to save'); } 
    finally { setIsSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this note?")) return;
    try {
      const res = await fetch(`/api/notes?id=${id}`, { method: 'DELETE' });
      if (res.ok) setNotes(notes.filter(note => note.id !== id));
    } catch (error) { alert('Failed to delete'); }
  };

  const filteredNotes = notes.filter(note => 
    note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    note.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) return <div className="min-h-screen bg-neutral-950 flex items-center justify-center text-white">Loading...</div>;

  return (
    <div className="min-h-screen bg-neutral-950">
      
      {/* Navbar with SEARCH BAR */}
      <nav className="bg-neutral-900 border-b border-neutral-800 px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4 sticky top-0 z-10 shadow-md">
        <h1 className="text-xl font-bold text-white tracking-tight">My Vault</h1>
        
        {/* Search Input */}
        <div className="relative w-full md:w-96">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-neutral-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
            </svg>
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-neutral-700 rounded-lg leading-5 bg-neutral-800 text-neutral-300 placeholder-neutral-500 focus:outline-none focus:bg-neutral-900 focus:border-white sm:text-sm transition-colors"
            placeholder="Search keywords..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex gap-4 items-center w-full md:w-auto justify-end">
          <span className="text-neutral-500 text-sm hidden lg:block">{session?.user?.email}</span>
          <button onClick={() => signOut({ callbackUrl: '/login' })} className="text-neutral-400 hover:text-red-500 text-sm font-medium transition-colors whitespace-nowrap">Lock Vault</button>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto p-6 mt-8">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-white">Your Thoughts</h2>
            <p className="text-neutral-400 mt-2">
              {/* Show count of notes */}
              {searchQuery ? `Found ${filteredNotes.length} matching notes` : 'Everything you want to remember, safe in one place.'}
            </p>
          </div>
          <button onClick={() => setIsModalOpen(true)} className="bg-white hover:bg-neutral-200 text-black px-5 py-2.5 rounded-xl font-bold transition-all shadow-lg active:scale-95">+ New Note</button>
        </div>

        {filteredNotes.length === 0 ? (
          <div className="text-center py-20 bg-neutral-900/50 rounded-2xl border border-dashed border-neutral-800">
            <p className="text-neutral-500 text-lg">
              {searchQuery ? "No matches found." : "The vault is empty."}
            </p>
            <p className="text-neutral-600 text-sm mt-1">
              {searchQuery ? "Try a different keyword." : "Start writing to fill the silence."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Map over FILTERED notes instead of all notes */}
            {filteredNotes.map((note) => (
              <div key={note.id} className="group bg-neutral-900 border border-neutral-800 rounded-xl p-6 hover:border-neutral-700 transition-all shadow-sm relative">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-semibold text-white line-clamp-1 pr-8">{note.title}</h3>
                  <button 
                    onClick={() => handleDelete(note.id)}
                    className="text-neutral-600 hover:text-red-500 transition-colors p-1"
                    title="Delete Note"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                  </button>
                </div>
                <p className="text-neutral-400 text-sm line-clamp-4 whitespace-pre-wrap">{note.content}</p>
                <div className="mt-4 pt-4 border-t border-neutral-800 text-xs text-neutral-600">
                  {new Date(note.createdAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-neutral-900 border border-neutral-800 w-full max-w-lg rounded-2xl p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
            <h3 className="text-xl font-bold text-white mb-4">New Entry</h3>
            <form onSubmit={handleCreateNote} className="space-y-4">
              <div><input type="text" placeholder="Title" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full bg-neutral-800 border-none rounded-lg px-4 py-3 text-white placeholder-neutral-500 focus:ring-2 focus:ring-white outline-none" /></div>
              <div><textarea placeholder="What's on your mind?" required rows={5} value={content} onChange={(e) => setContent(e.target.value)} className="w-full bg-neutral-800 border-none rounded-lg px-4 py-3 text-white placeholder-neutral-500 focus:ring-2 focus:ring-white outline-none resize-none" /></div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-neutral-400 hover:text-white font-medium transition-colors">Cancel</button>
                <button type="submit" disabled={isSaving} className="bg-white hover:bg-neutral-200 text-black px-6 py-2 rounded-lg font-bold transition-all disabled:opacity-50">{isSaving ? 'Saving...' : 'Save Note'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}