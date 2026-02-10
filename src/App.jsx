import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { RefreshCw, Plus, Edit2, XCircle, Check, Trash2 } from 'lucide-react';

// Utility function to calculate ranks based on rating and sort the participants
const rankParticipants = (participants) => {
  if (!participants || participants.length === 0) {
    return [];
  }

  // 1. Sort by rating (descending)
  const sorted = [...participants].sort((a, b) => b.rating - a.rating);

  // 2. Assign ranks, handling ties
  let currentRank = 1;
  for (let i = 0; i < sorted.length; i++) {
    // If the rating is the same as the previous participant, assign the same rank
    if (i > 0 && sorted[i].rating === sorted[i - 1].rating) {
      sorted[i].rank = sorted[i - 1].rank;
    } else {
      // Otherwise, assign the rank based on the current position
      sorted[i].rank = currentRank;
    }
    currentRank++;
  }

  return sorted;
};

// Main Application Component
const App = () => {
  // Initial data setup
  const initialParticipants = rankParticipants([
    { name: 'Harsha vardhan', rating: 2050 }, // Set above 2000 for testing
    { name: 'Amarnadh', rating: 1400 },
    { name: 'yaswanth', rating: 1100 },
    { name: 'Sam babu', rating: 2100 }, // Another one for testing
  ]);

  const [title, setTitle] = useState("Project Performance Leaderboard");
  const [participants, setParticipants] = useState(initialParticipants);
  const [error, setError] = useState(null);
  const [newParticipantName, setNewParticipantName] = useState("");
  const [editingName, setEditingName] = useState(null);
  const [editingRatingValue, setEditingRatingValue] = useState("");
  
  // Memoized function to update the leaderboard (sort and rank)
  const updateLeaderboard = useCallback((newParticipants, currentError = null) => {
    const rankedParticipants = rankParticipants(newParticipants);
    setParticipants(rankedParticipants);
    setError(currentError);
  }, []);

  // Handler for adding a new participant
  const handleAddParticipant = () => {
    setError(null);
    const name = newParticipantName.trim();

    if (name === "") {
      setError("Participant name cannot be empty.");
      return;
    }

    // Duplicate name check (case-insensitive)
    if (participants.some(p => p.name.toLowerCase() === name.toLowerCase())) {
      setError(`Error: Participant named '${name}' already exists.`);
      return;
    }

    const newParticipant = {
      name: name,
      // Default new rating
      rating: 1000,
    };

    const newParticipants = [...participants, newParticipant];
    updateLeaderboard(newParticipants, null);
    setNewParticipantName("");
  };

  // Handler for removing a participant
  


  // Handler for initiating the rating edit mode
  const startEditRating = (name, currentRating) => {
    setEditingName(name);
    setEditingRatingValue(String(currentRating));
    setError(null);
  };

  // Handler for saving the edited rating
  const handleSaveRating = (nameToEdit) => {
    setError(null);
    const newRatingString = editingRatingValue.trim();

    // Check 1: Non-integer value check
    const newRating = parseInt(newRatingString, 10);
    if (isNaN(newRating) || !Number.isInteger(newRating)) {
      setError("Error: Rating must be a whole integer number.");
      return;
    }

    // Check 2: Rating bounds check (warning only)
    let currentError = null;
    if (newRating < 100 || newRating > 3000) {
      currentError = "Warning: Rating is outside the typical 100-3000 range, but was accepted.";
    }
    
    // Update the participant's rating
    const updatedParticipants = participants.map(p =>
      p.name === nameToEdit ? { ...p, rating: newRating } : p
    );

    updateLeaderboard(updatedParticipants, currentError);
    setEditingName(null);
    setEditingRatingValue("");
  };
  
  // Function to determine rank badge styling
  const getRankStyle = (rank) => {
    switch (rank) {
      case 1:
        return 'bg-yellow-400 text-gray-900 font-extrabold shadow-lg ring-4 ring-yellow-200'; // Gold
      case 2:
        return 'bg-slate-300 text-gray-800 font-bold shadow-md ring-2 ring-slate-200'; // Silver
      case 3:
        return 'bg-amber-600 text-white font-bold shadow-md'; // Bronze
      default:
        return 'bg-indigo-600 text-white font-medium'; // Standard
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 p-4 sm:p-8 font-inter">
      {/* Custom fonts and styles (Keyframes) */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@100..900&display=swap');
        .font-inter { font-family: 'Inter', sans-serif; }
        
        /* Keyframe for a subtle lift on hover */
        @keyframes lift {
          from { transform: translateY(0); }
          to { transform: translateY(-2px); }
        }
        .lift-on-hover:hover {
          animation: lift 0.2s ease-in-out forwards;
        }

        /* Custom focus style for editing input */
        .rating-input:focus {
            outline: none;
            box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.5); /* Indigo-500 ring */
        }

        /* ---------------------------------------------------- */
        /* KEYFRAMES FOR SMOOTH, BREATHING FIRE EFFECT (REVERTED) */
        /* ---------------------------------------------------- */
        @keyframes realFireGlow {
            0% { 
                box-shadow: 0 0 10px rgba(255,140,0,0.7), 0 0 20px rgba(255,69,0,0.4); /* Darker, less intense start */
                background-color: rgba(255,165,0,0.05);
                opacity: 1;
                transform: scale(1.0); /* Subtle start scale */
            }
            50% { 
                box-shadow: 0 0 15px rgba(255,215,0,1.0), 0 0 30px rgba(255,165,0,0.6); /* Peak intensity and brightness */
                background-color: rgba(255,165,0,0.15);
                opacity: 0.98;
                transform: scale(1.005); /* Subtle scale up */
            }
            100% { 
                box-shadow: 0 0 8px rgba(255,100,0,0.6), 0 0 18px rgba(255,80,0,0.3); /* Return to less intense */
                background-color: rgba(255,140,0,0.08);
                opacity: 1;
                transform: scale(1.0); /* Subtle end scale */
            }
        }

        /* Apply the dynamic fire animation with a smooth, alternating duration */
        .fire-effect {
            /* Now uses ease-in-out for smoothness, longer duration, and alternates */
            animation: realFireGlow 1.2s infinite ease-in-out alternate;
            border-radius: 0.75rem; 
            position: relative;
            z-index: 10; 
        }

        /* Text glow for fire effect */
        .fire-effect .fire-text {
            /* Create a pulsating text shadow that matches the fire colors */
            text-shadow: 0 0 3px rgba(255, 255, 102, 0.8), 0 0 5px rgba(255, 150, 50, 0.6);
            transition: text-shadow 0.1s;
        }
      `}</style>
      <div className="max-w-4xl mx-auto py-8">

        {/* Header and Title Editor */}
        <div className="bg-white p-6 rounded-2xl shadow-xl mb-8 border-t-4 border-indigo-600">
          <label htmlFor="title-input" className="block text-sm font-semibold text-gray-700 mb-2">
            Leaderboard Title
          </label>
          <input
            id="title-input"
            type="text"
            className="w-full p-3 border border-gray-300 rounded-lg text-lg font-extrabold text-gray-800
                         focus:ring-indigo-500 focus:border-indigo-500 transition duration-200"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter custom leaderboard title"
          />
        </div>

        {/* Error/Warning Display */}
        {error && (
          <div className={`border px-4 py-3 rounded-xl relative mb-8 flex items-center shadow-lg transition duration-300 
            ${error.startsWith('Error') 
              ? 'bg-red-100 border-red-500 text-red-800' 
              : 'bg-yellow-100 border-yellow-500 text-yellow-800'}`
          } role="alert">
            <XCircle className="w-5 h-5 mr-3 flex-shrink-0" />
            <span className="block sm:inline font-medium">{error}</span>
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Leaderboard Display (2/3 width on large screens) */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-2xl p-6">
            <h2 className="text-2xl font-extrabold text-gray-900 mb-6 border-b pb-3 border-indigo-100 flex items-center">
              <RefreshCw className="w-5 h-5 mr-3 text-indigo-500" />
              Current Ranks
            </h2>

            {/* Leaderboard Table */}
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-indigo-50/50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider rounded-tl-lg">Rank</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Rating</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider rounded-tr-lg">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {participants.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="px-6 py-6 text-center text-sm text-gray-500 italic">No participants added yet.</td>
                    </tr>
                  ) : (
                    participants.map((p) => (
                      <tr key={p.name} className={`hover:bg-indigo-50/20 transition duration-150 ${p.rating > 2000 ? 'fire-effect' : ''}`}>
                        <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          <span className={`px-3 py-1 inline-flex text-xs leading-5 rounded-full ${getRankStyle(p.rank)}`}>
                            {p.rank}
                          </span>
                        </td>
                        <td className={`px-6 py-4 whitespace-nowrap text-base font-semibold text-gray-800 ${p.rating > 2000 ? 'fire-text' : ''}`}>{p.name}</td>
                        <td className={`px-6 py-4 whitespace-nowrap text-sm text-center ${p.rating > 2000 ? 'fire-text' : ''}`}>
                          {editingName === p.name ? (
                            <input
                              type="number"
                              className="w-24 p-1 border-2 border-indigo-400 rounded-md text-center text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-600 transition duration-150 rating-input"
                              value={editingRatingValue}
                              onChange={(e) => setEditingRatingValue(e.target.value)}
                              onBlur={() => handleSaveRating(p.name)} // Save on blur
                              onKeyDown={(e) => e.key === 'Enter' && handleSaveRating(p.name)} // Save on Enter
                              autoFocus
                              min="0"
                            />
                          ) : (
                            <span className="font-extrabold text-lg text-indigo-700">{p.rating}</span>
                          )}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                          {editingName === p.name ? (
                            <button
                              onClick={() => handleSaveRating(p.name)}
                              className="text-white bg-green-600 hover:bg-green-700 p-2 rounded-full shadow-lg transition duration-150 lift-on-hover"
                              aria-label="Save rating"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                          ) : (
                            <>
                              <button
                                onClick={() => startEditRating(p.name, p.rating)}
                                className="text-indigo-600 hover:text-indigo-900 p-2 rounded-full hover:bg-indigo-100 transition duration-150 lift-on-hover"
                                aria-label={`Edit rating for ${p.name}`}
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteParticipant(p.name)}
                                className="text-red-500 hover:text-red-700 p-2 rounded-full hover:bg-red-100 transition duration-150 lift-on-hover"
                                aria-label={`Delete participant ${p.name}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Add Participant Panel */}
          <div className="lg:col-span-1 space-y-8">
            <div className="bg-white p-6 rounded-2xl shadow-2xl border-l-4 border-green-500">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <Plus className="w-5 h-5 mr-2 text-green-500" />
                Add Participant
              </h3>
              <div>
                <input
                  type="text"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 transition duration-200"
                  value={newParticipantName}
                  onChange={(e) => setNewParticipantName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddParticipant()}
                  placeholder="Enter unique participant name"
                />
                <button
                  onClick={handleAddParticipant}
                  className="mt-4 w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold py-3 px-4 rounded-xl shadow-lg transition duration-300 transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Add to Leaderboard
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
