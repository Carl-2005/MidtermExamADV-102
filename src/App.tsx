import { useState, useEffect } from 'react';

const INITIAL_CDS = [
  { id: 1, title: 'Crash Landing on You', artist: 'Hyun Bin, Son Ye-jin', copies: 3 },
  { id: 2, title: 'Goblin', artist: ' Gong Yoo, Kim Go-eun', copies: 2 },
  { id: 3, title: 'Descendants of the Sun', artist: 'Song Joong-ki, Song Hye-kyo', copies: 4 },
  { id: 4, title: 'Encounter', artist: 'Lee Seung-gi, Park Shin-hye', copies: 2 },
  { id: 5, title: "What's Wrong with Secretary Kim", artist: 'Park Seo-joon, Kim Jung-eun', copies: 3 },
  { id: 6, title: 'Itaewon Class', artist: 'Park Seo-joon, Kim Da-mi', copies: 2 },
  { id: 7, title: 'Vincenzo', artist: 'Song Joong-ki, Jeon Yeo-been', copies: 3 },
  { id: 8, title: 'The Glory', artist: 'Song Hye-kyo, Lee Do-hyun', copies: 2 },
  { id: 9, title: 'Business Proposal', artist: 'Ahn Hyo-seop, Kim Se-jeong', copies: 4 },
  { id: 10, title: 'Twenty-Five Twenty-One', artist: 'Nam Joo-hyuk, Kim Tae-ri', copies: 3 }
];

const RENTAL_FEE = 250;
const PENALTY_PER_DAY = 50;
const RENTAL_DAYS = 7;

function App() {
  const [cds, setCds] = useState(() => {
    const saved = localStorage.getItem('cdInventory');
    return saved ? JSON.parse(saved) : INITIAL_CDS;
  });

  const [borrowed, setBorrowed] = useState(() => {
    const saved = localStorage.getItem('borrowedCDs');
    return saved ? JSON.parse(saved) : [];
  });

  const [borrowedAllTime, setBorrowedAllTime] = useState(() => {
    const saved = localStorage.getItem('borrowedAllTime');
    return saved ? JSON.parse(saved) : 0;
  });

  const [totalIncome, setTotalIncome] = useState(() => {
    const saved = localStorage.getItem('totalIncome');
    return saved ? JSON.parse(saved) : 0;
  });

  const [selectedCdId, setSelectedCdId] = useState('');
  const [borrowerName, setBorrowerName] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    localStorage.setItem('cdInventory', JSON.stringify(cds));
  }, [cds]);

  useEffect(() => {
    localStorage.setItem('borrowedCDs', JSON.stringify(borrowed));
  }, [borrowed]);

  useEffect(() => {
    localStorage.setItem('borrowedAllTime', JSON.stringify(borrowedAllTime));
  }, [borrowedAllTime]);

  useEffect(() => {
    localStorage.setItem('totalIncome', JSON.stringify(totalIncome));
  }, [totalIncome]);

  const calculatePenalty = (dueDate) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    const diffTime = today - due;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays > 0) {
      return diffDays * PENALTY_PER_DAY;
    }
    return 0;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const handleBorrow = () => {
    if (!selectedCdId || !borrowerName.trim()) {
      setMessage('Please select a CD and enter borrower name');
      return;
    }

    const cd = cds.find(c => c.id === parseInt(selectedCdId));
    if (!cd || cd.copies <= 0) {
      setMessage('CD not available.');
      return;
    }

    const borrowDate = new Date();
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + RENTAL_DAYS);

    const newBorrowed = {
      id: Date.now(),
      cdId: cd.id,
      cdTitle: cd.title,
      cdArtist: cd.artist,
      borrowerName: borrowerName.trim(),
      borrowDate: borrowDate.toISOString(),
      dueDate: dueDate.toISOString(),
      rentalFee: RENTAL_FEE
    };

    setCds(prev => prev.map(c => c.id === cd.id ? { ...c, copies: c.copies - 1 } : c));
    setBorrowed(prev => [...prev, newBorrowed]);
    setBorrowedAllTime(prev => prev + 1);
    setTotalIncome(prev => prev + RENTAL_FEE);
    setBorrowerName('');
    setSelectedCdId('');
    setMessage('CD borrowed successfully!');
    setTimeout(() => setMessage(''), 3000);
  };

  const handleReturn = (borrowedId) => {
    const item = borrowed.find(b => b.id === borrowedId);
    if (!item) return;

    const penalty = calculatePenalty(item.dueDate);
    const totalAmount = item.rentalFee + penalty;

    const cd = cds.find(c => c.id === item.cdId);
    if (cd) {
      setCds(prev => prev.map(c => c.id === item.cdId ? { ...c, copies: c.copies + 1 } : c));
    }

    setBorrowed(prev => prev.filter(b => b.id !== borrowedId));
    setTotalIncome(prev => prev + penalty);
    setMessage(`CD returned! Penalty: PHP ${penalty}`);
    setTimeout(() => setMessage(''), 3000);
  };

  const availableCDs = cds.filter(cd => cd.copies > 0);
  const unavailableCDs = cds.filter(cd => cd.copies === 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-rose-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
            🎬 K-Drama CD Rental
          </h1>
          <p className="text-gray-600">Manage your favorite K-Drama movie rentals</p>
        </header>

        {message && (
          <div className={`mb-6 p-4 rounded-lg text-center font-medium ${message.includes('Penalty') ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
            {message}
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-2xl font-bold text-purple-600 mb-4">📊 Statistics</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                <span className="font-medium">Total Income</span>
                <span className="text-xl font-bold text-purple-600">PHP {totalIncome.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-pink-50 rounded-lg">
                <span className="font-medium">Total Borrowed (All Time)</span>
                <span className="text-xl font-bold text-pink-600">{borrowedAllTime}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-2xl font-bold text-rose-600 mb-4">💰 Pricing</h2>
            <div className="space-y-2 text-gray-700">
              <p>Rental Fee: <span className="font-bold">PHP {RENTAL_FEE}</span></p>
              <p>Rental Period: <span className="font-bold">{RENTAL_DAYS} days</span></p>
              <p>Overdue Penalty: <span className="font-bold">PHP {PENALTY_PER_DAY} per day</span></p>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-2xl font-bold text-green-600 mb-4">✅ Available CDs</h2>
            {availableCDs.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No CDs available for rent</p>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {availableCDs.map(cd => (
                  <div key={cd.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <h3 className="font-bold text-gray-800">{cd.title}</h3>
                    <p className="text-sm text-gray-600">{cd.artist}</p>
                    <p className="text-sm text-green-600 font-medium mt-1">Available: {cd.copies} copy{cd.copies !== 1 ? 's' : ''}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-2xl font-bold text-red-600 mb-4">❌ Unavailable CDs</h2>
            {unavailableCDs.length === 0 ? (
              <p className="text-gray-500 text-center py-8">All CDs are available</p>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {unavailableCDs.map(cd => (
                  <div key={cd.id} className="border border-gray-200 rounded-lg p-4 opacity-75">
                    <h3 className="font-bold text-gray-800">{cd.title}</h3>
                    <p className="text-sm text-gray-600">{cd.artist}</p>
                    <p className="text-sm text-red-600 font-medium mt-1">Available: 0 copies</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-bold text-blue-600 mb-4">📤 Borrow a CD</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Select CD</label>
              <select
                value={selectedCdId}
                onChange={(e) => setSelectedCdId(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">-- Choose a CD --</option>
                {availableCDs.map(cd => (
                  <option key={cd.id} value={cd.id}>
                    {cd.title} - {cd.artist} ({cd.copies} available)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Borrower Name</label>
              <input
                type="text"
                value={borrowerName}
                onChange={(e) => setBorrowerName(e.target.value)}
                placeholder="Enter borrower name"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          <button
            onClick={handleBorrow}
            className="mt-4 w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold py-3 px-6 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all transform hover:scale-105"
          >
            Borrow CD
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-orange-600 mb-4">📥 Borrowed CDs</h2>
          {borrowed.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No CDs currently borrowed</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">CD Title</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Borrower</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Borrow Date</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Due Date</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Penalty</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {borrowed.map(item => {
                    const penalty = calculatePenalty(item.dueDate);
                    const isOverdue = penalty > 0;
                    return (
                      <tr key={item.id} className={`border-b hover:bg-gray-50 ${isOverdue ? 'bg-red-50' : ''}`}>
                        <td className="px-4 py-3 text-sm font-medium text-gray-800">{item.cdTitle}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{item.borrowerName}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{formatDate(item.borrowDate)}</td>
                        <td className={`px-4 py-3 text-sm font-medium ${isOverdue ? 'text-red-600' : 'text-gray-600'}`}>
                          {formatDate(item.dueDate)}
                        </td>
                        <td className="px-4 py-3 text-sm font-bold">
                          <span className={isOverdue ? 'text-red-600' : 'text-green-600'}>
                            PHP {penalty.toLocaleString()}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <button
                            onClick={() => handleReturn(item.id)}
                            className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-4 py-2 rounded-lg hover:from-orange-600 hover:to-red-600 transition-all font-medium"
                          >
                            Return
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
