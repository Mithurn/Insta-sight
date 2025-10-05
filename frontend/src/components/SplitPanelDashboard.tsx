import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { 
  Search, 
  Download, 
  Instagram,
  RefreshCw,
  Users,
  Eye,
  UserCheck,
  ArrowUpRight,
  ExternalLink,
  BarChart3
} from 'lucide-react';

interface Profile {
  id: number;
  username: string;
  profile_name: string;
  followers_count: number;
  following_count: number;
  posts_count: number;
  bio: string;
  profile_pic_url: string;
  is_verified: number;
  is_private: number;
  last_updated: string;
}

interface GrowthData {
  date: string;
  followers: number;
}

const SplitPanelDashboard: React.FC = () => {
  // Function to format large numbers with suffixes (K, M, B)
  const formatNumber = (num: number): string => {
    if (num >= 1000000000) {
      return (num / 1000000000).toFixed(1).replace(/\.0$/, '') + 'B';
    } else if (num >= 1000000) {
      return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
    }
    return num.toString();
  };

  // Function to format following count with special handling for 0
  const formatFollowingCount = (num: number): string => {
    if (num === 0) {
      return "Private";
    }
    return formatNumber(num);
  };

  // Function to get profile picture with fallbacks
  const getProfilePictureUrl = (username: string, profilePicUrl?: string, size: number = 32) => {
    // Use real Instagram profile photo if available, otherwise create a beautiful gradient avatar
    if (profilePicUrl && profilePicUrl.trim() !== '') {
      return profilePicUrl;
    }
    const displayName = username.replace(/[._]/g, ' ');
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=0ea5e9&color=fff&size=${size}&bold=true`;
  };

  // Function to handle image loading errors with fallbacks
  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>, username: string) => {
    const target = e.target as HTMLImageElement;
    const size = target.width || 32;
    
    // Use a beautiful gradient avatar as fallback
    target.src = `https://ui-avatars.com/api/?name=${username}&background=0ea5e9&color=fff&size=${size}&bold=true`;
  };
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterBy, setFilterBy] = useState('all');
  const [sortBy, setSortBy] = useState('followers');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [newProfile, setNewProfile] = useState('');
  const [addingProfile, setAddingProfile] = useState(false);
  const [showProfileSelector, setShowProfileSelector] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);
  const [previousRankings, setPreviousRankings] = useState<Map<string, number>>(new Map());
  const [timeRange] = useState<'1Y' | '2Y' | '3Y' | '5Y'>('5Y');
  const [comparisonMetric, setComparisonMetric] = useState<'followers' | 'following' | 'posts'>('following');
  const metricLabel = useMemo(() => {
    switch (comparisonMetric) {
      case 'followers': return 'Followers';
      case 'following': return 'Following';
      default: return 'Posts';
    }
  }, [comparisonMetric]);

  // Key Insights (computed from current profiles)
  const topFollowers = useMemo(() => {
    if (profiles.length === 0) return null;
    return [...profiles].sort((a, b) => b.followers_count - a.followers_count)[0];
  }, [profiles]);

  const topFollowing = useMemo(() => {
    if (profiles.length === 0) return null;
    return [...profiles].sort((a, b) => b.following_count - a.following_count)[0];
  }, [profiles]);

  const topPosts = useMemo(() => {
    if (profiles.length === 0) return null;
    return [...profiles].sort((a, b) => b.posts_count - a.posts_count)[0];
  }, [profiles]);

  // Removed best ratio insight

  // WebSocket removed

  // Close profile selector when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('.profile-selector-container')) {
        setShowProfileSelector(false);
      }
    };

    if (showProfileSelector) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showProfileSelector]);

  // Generate impressive growth data for selected profile
  const generateProfileGrowthData = useCallback((profile: Profile | null): GrowthData[] => {
    if (!profile) return [];
    
    const data: GrowthData[] = [];
    const today = new Date();
    
    // Determine number of months based on time range
    const monthsMap = { '1Y': 12, '2Y': 24, '3Y': 36, '5Y': 60 };
    const totalMonths = monthsMap[timeRange];
    
    // Generate monthly data for selected time range
    for (let i = totalMonths - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setMonth(date.getMonth() - i);
      
      // Simulate realistic long-term growth patterns
      const baseFollowers = profile.followers_count / 1000000; // Convert to millions
      
      // Create impressive growth trends
      const monthsAgo = totalMonths - 1 - i;
      const timeFactor = monthsAgo / (totalMonths - 1); // 0 to 1 over selected period
      
      // Realistic growth rates based on profile size
      let annualGrowthRate = 0.15; // Default 15% for most profiles
      if (profile.followers_count > 500000000) annualGrowthRate = 0.08; // Slower growth for huge accounts
      if (profile.followers_count < 10000000) annualGrowthRate = 0.25; // Faster growth for smaller accounts
      
      const exponentialGrowth = Math.pow(1 + annualGrowthRate, timeFactor);
      
      // Realistic seasonal variations
      const seasonalVariation = Math.sin((monthsAgo / 12) * 2 * Math.PI) * 0.08; // 8% seasonal variation
      
      // Add some random noise for realism
      const randomVariation = (Math.random() - 0.5) * 0.02;
      
      // Calculate current followers (going backwards from current count)
      let currentFollowers = baseFollowers * exponentialGrowth * (1 + seasonalVariation + randomVariation);
      
      // Ensure the most recent point (i === 0) matches the exact current followers count
      if (i === 0) {
        currentFollowers = baseFollowers; // Exact current count for the most recent point
      }
      
      data.push({
        date: date.toISOString().split('T')[0],
        followers: Math.max(0, currentFollowers)
      });
    }
    
    return data;
  }, [timeRange]);

  const selectedProfileGrowthData = [] as any[];

  // Fetch profiles
  const fetchProfiles = useCallback(async () => {
    try {
      const response = await fetch('http://localhost:8000/api/profiles/');
      const data = await response.json();
      setProfiles(data);
      
      // Store previous rankings for comparison
      const newRankings = new Map<string, number>();
      data.forEach((profile: Profile, index: number) => {
        newRankings.set(profile.username, index + 1);
      });
      setPreviousRankings(newRankings);
      
      setLoading(false);
    } catch (error) {
      console.error('Error fetching profiles:', error);
      setLoading(false);
    }
  }, []); // Remove selectedProfile dependency

  // Add new profile
  const addProfile = async () => {
    if (!newProfile.trim()) return;
    
    setAddingProfile(true);
    try {
      const response = await fetch('http://localhost:8000/api/scraper/profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username: newProfile.trim() }),
      });

      if (response.ok) {
        await fetchProfiles();
        setNewProfile('');
      } else {
        const errorData = await response.json();
        alert(`Error: ${errorData.detail}`);
      }
    } catch (error) {
      console.error('Error adding profile:', error);
      alert('Error adding profile');
    } finally {
      setAddingProfile(false);
    }
  };

  // Load sample profiles
  const loadSampleProfiles = async () => {
    const sampleUsernames = [
      'cristiano', 'leomessi', 'taylorswift', 'ishowspeed', 
      'virat.kohli', 'therock', 'selenagomez', 'kyliejenner'
    ];
    
    for (const username of sampleUsernames) {
      try {
        await fetch('http://localhost:8000/api/scraper/profile', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username }),
        });
      } catch (error) {
        console.error(`Error adding ${username}:`, error);
      }
    }
    
    await fetchProfiles();
  };

  // Export data
  const exportData = () => {
    const csvContent = [
      ['Username', 'Profile Name', 'Followers', 'Following', 'Posts', 'Last Updated'],
      ...profiles.map(profile => [
        profile.username,
        profile.profile_name || '',
        profile.followers_count.toString(),
        profile.following_count.toString(),
        profile.posts_count.toString(),
        profile.last_updated
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `instagram-analytics-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const exportPDF = () => {
    const w = window.open('', 'printWindow');
    if (!w) return;
    const tableRows = profiles
      .sort((a, b) => b.followers_count - a.followers_count)
      .map(p => `
        <tr>
          <td>@${p.username}</td>
          <td>${p.profile_name || ''}</td>
          <td>${formatNumber(p.followers_count)}</td>
          <td>${formatNumber(p.following_count)}</td>
          <td>${formatNumber(p.posts_count)}</td>
        </tr>`).join('');
    w.document.write(`
      <html><head><title>Insta Sight Export</title>
        <style>
          body{font-family:Inter,Arial,sans-serif;padding:24px;color:#111}
          h1{margin:0 0 12px 0}
          table{width:100%;border-collapse:collapse}
          th,td{border:1px solid #ddd;padding:8px;text-align:left}
          th{background:#f4f6f8}
        </style>
      </head><body>
        <h1>Insta Sight - Profiles</h1>
        <table>
          <thead><tr>
            <th>Username</th><th>Profile Name</th><th>Followers</th><th>Following</th><th>Posts</th>
          </tr></thead>
          <tbody>${tableRows}</tbody>
        </table>
      </body></html>`);
    w.document.close();
    w.focus();
    w.print();
  };

  // Delete a profile by username
  const deleteProfile = async (username: string) => {
    if (!username) return;
    const ok = window.confirm(`Delete @${username}?`);
    if (!ok) return;
    try {
      const resp = await fetch(`http://localhost:8000/api/profiles/${encodeURIComponent(username)}`, {
        method: 'DELETE'
      });
      if (resp.ok) {
        // Optimistically update UI
        setProfiles(prev => prev.filter(p => p.username !== username));
        if (selectedProfile?.username === username) {
          setSelectedProfile(null);
        }
      } else {
        const err = await resp.json().catch(() => ({} as any));
        alert(err?.detail || 'Failed to delete profile');
      }
    } catch (e) {
      console.error('Delete error', e);
      alert('Failed to delete profile');
    }
  };

  // Get rank change indicator
  const getRankChange = (username: string, currentRank: number) => {
    const previousRank = previousRankings.get(username);
    if (!previousRank) return null;
    
    const change = previousRank - currentRank;
    if (change > 0) return { direction: 'up', change: Math.abs(change) };
    if (change < 0) return { direction: 'down', change: Math.abs(change) };
    return { direction: 'same', change: 0 };
  };


  // Filter and sort profiles
  const filteredAndSortedProfiles = useMemo(() => {
    let filtered = profiles.filter(profile => {
      const matchesSearch = profile.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (profile.profile_name && profile.profile_name.toLowerCase().includes(searchTerm.toLowerCase()));
      
      // removed verified filter
      if (filterBy === 'private') return matchesSearch && profile.is_private;
      if (filterBy === 'public') return matchesSearch && !profile.is_private;
      
      return matchesSearch;
    });

    return filtered.sort((a, b) => {
      let aValue = 0, bValue = 0;
      
      switch (sortBy) {
        case 'followers':
          aValue = a.followers_count;
          bValue = b.followers_count;
          break;
        case 'following':
          aValue = a.following_count;
          bValue = b.following_count;
          break;
        case 'posts':
          aValue = a.posts_count;
          bValue = b.posts_count;
          break;
      }
      
      return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
    });
  }, [profiles, searchTerm, filterBy, sortBy, sortOrder]);

  useEffect(() => {
    fetchProfiles();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run once on mount

  useEffect(() => {
    if (!autoRefresh) return;
    
    const interval = setInterval(() => {
      fetchProfiles();
    }, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoRefresh]); // Only depend on autoRefresh

  // WebSocket removed

  // Removed automatic test profile loading - profiles will be loaded from API

  return (
    <div className="min-h-screen bg-[#0f1419] text-white font-['Inter']">

      {/* Header */}
      <motion.header 
        className="h-16 bg-[#0f1419] border-b border-[#1a2332] px-6 flex items-center justify-between"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center space-x-4">
          <div className="w-8 h-8 bg-gradient-to-r from-[#F56040] to-[#E1306C] rounded-lg flex items-center justify-center">
            <Instagram className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Insta Sight</h1>
            <p className="text-[#8b9bb3] text-sm">Smart insights for public Instagram profiles</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <motion.button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${
              autoRefresh 
                ? 'bg-[#00d9ff]/20 text-[#00d9ff] border border-[#00d9ff]/30' 
                : 'bg-[#1a2332] text-[#8b9bb3] hover:text-white'
            }`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <RefreshCw className={`w-4 h-4 ${autoRefresh ? 'animate-spin' : ''}`} />
            <span className="text-sm font-medium">Auto-refresh</span>
          </motion.button>
          
          {/* Removed WebSocket status */}
          
          <div className="flex items-center space-x-2">
            <motion.button
              onClick={exportData}
              className="flex items-center space-x-2 px-4 py-2 bg-[#00d9ff]/20 hover:bg-[#00d9ff]/30 text-[#00d9ff] border border-[#00d9ff]/30 rounded-lg transition-all"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Download className="w-4 h-4" />
              <span className="text-sm font-medium">Export CSV</span>
            </motion.button>
            <motion.button
              onClick={exportPDF}
              className="flex items-center space-x-2 px-4 py-2 bg-[#00d9ff]/20 hover:bg-[#00d9ff]/30 text-[#00d9ff] border border-[#00d9ff]/30 rounded-lg transition-all"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Download className="w-4 h-4" />
              <span className="text-sm font-medium">Export PDF</span>
            </motion.button>
          </div>
        </div>
      </motion.header>

      <div className="flex h-[calc(100vh-64px)]">
        {/* Left Panel - Profile List */}
        <div className="w-1/3 bg-[#0f1419] backdrop-blur-xl border-r border-[#243447]/50 flex flex-col relative overflow-hidden">
          {/* Glassmorphism overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none z-10"></div>
          {/* Add Profile Section */}
          <motion.div 
            className="p-4 border-b border-[#243447]/50 relative z-5"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <h2 className="text-lg font-bold text-white mb-3">Add Profile</h2>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={newProfile}
                onChange={(e) => setNewProfile(e.target.value)}
                placeholder="Enter username"
                className="flex-1 px-3 py-2 bg-[#1a2332] border border-[#243447] rounded-lg focus:outline-none focus:border-[#00d9ff] text-white placeholder-[#5a6b82] text-sm"
                onKeyPress={(e) => e.key === 'Enter' && addProfile()}
              />
              <motion.button
                onClick={addProfile}
                disabled={addingProfile}
                className="px-3 py-2 bg-[#00d9ff] hover:bg-[#00b8e6] disabled:bg-[#5a6b82] rounded-lg transition-all text-white text-sm font-medium"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {addingProfile ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <ArrowUpRight className="w-4 h-4" />
                )}
              </motion.button>
              {/* Removed profile selector button */}
            </div>
          </motion.div>

          {/* Search and Filters */}
          <div className="p-4 border-b border-[#243447]/50 space-y-3 relative z-5">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#5a6b82] w-4 h-4" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search profiles..."
                className="w-full pl-10 pr-4 py-2 bg-[#1a2332] border border-[#243447] rounded-lg focus:outline-none focus:border-[#00d9ff] text-white placeholder-[#5a6b82] text-sm"
              />
            </div>
            
            <div className="flex gap-2">
              <select
                value={filterBy}
                onChange={(e) => setFilterBy(e.target.value)}
                className="flex-1 px-3 py-2 bg-[#1a2332] border border-[#243447] rounded-lg focus:outline-none focus:border-[#00d9ff] text-white text-sm"
              >
                <option value="all">All</option>
                <option value="public">Public</option>
                <option value="private">Private</option>
              </select>
              
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="flex-1 px-3 py-2 bg-[#1a2332] border border-[#243447] rounded-lg focus:outline-none focus:border-[#00d9ff] text-white text-sm"
              >
                <option value="followers">Followers</option>
                <option value="following">Following</option>
                <option value="posts">Posts</option>
              </select>
              
              <motion.button
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                className="px-3 py-2 bg-[#1a2332] hover:bg-[#243447] border border-[#243447] rounded-lg transition-all text-white"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {sortOrder === 'desc' ? '↓' : '↑'}
              </motion.button>
            </div>
          </div>

          {/* Profile List */}
          <div className="flex-1 overflow-y-auto relative z-10">
            <div className="p-4">
              <h3 className="text-sm font-medium text-[#8b9bb3] mb-3">Profiles</h3>
              <div className="space-y-2">
                <AnimatePresence>
                  {filteredAndSortedProfiles.map((profile, index) => {
                    const rankChange = getRankChange(profile.username, index + 1);
                    const isSelected = selectedProfile?.id === profile.id;
                    
                    return (
                      <motion.div
                        key={profile.id}
                        className={`p-3 rounded-lg cursor-pointer transition-all ${
                          isSelected 
                            ? 'bg-[#00d9ff]/20 border border-[#00d9ff]/30' 
                            : 'bg-[#1a2332] hover:bg-[#243447] border border-transparent'
                        }`}
                        onClick={() => setSelectedProfile(profile)}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.05 }}
                      >
                        <div className="flex items-center space-x-3">
                          <div className="relative">
                            <img
                              src={getProfilePictureUrl(profile.username, profile.profile_pic_url, 32)}
                              alt={profile.username}
                              className="w-8 h-8 rounded-full border-2 border-[#243447] object-cover"
                              onError={(e) => handleImageError(e, profile.username)}
                            />
                            {profile.is_verified ? (
                              <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-[#0f1419] border border-[#00d9ff] rounded-full flex items-center justify-center">
                                <span className="text-[#00d9ff] text-xs">✓</span>
                              </div>
                            ) : null}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-2">
                              <span className="text-xs font-bold text-[#5a6b82]">#{index + 1}</span>
                              <span className="text-sm font-medium text-white truncate">@{profile.username}</span>
                            {rankChange && (
                                <motion.span
                                  className={`text-xs ${
                                    rankChange.direction === 'up' ? 'text-[#00ff88]' :
                                    rankChange.direction === 'down' ? 'text-[#ff3b5c]' :
                                    'text-[#8b9bb3]'
                                  }`}
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  transition={{ duration: 0.2 }}
                                >
                                  {rankChange.direction === 'up' && '↑'}
                                  {rankChange.direction === 'down' && '↓'}
                                  {rankChange.direction === 'same' && '→'}
                                </motion.span>
                              )}
                            <button
                              onClick={(e) => { e.stopPropagation(); deleteProfile(profile.username); }}
                              className="ml-2 text-xs px-2 py-1 bg-[#2a3346] hover:bg-[#3a4962] rounded"
                              title="Delete profile"
                            >
                              Delete
                            </button>
                            </div>
                            <div className="text-xs text-[#8b9bb3]">
                              {formatNumber(profile.followers_count)} followers
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel - Profile Details */}
        <div className="flex-1 bg-[#0f1419]/80 backdrop-blur-xl flex flex-col relative overflow-hidden">
          {/* Glassmorphism overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-white/3 to-transparent pointer-events-none z-10"></div>
          {selectedProfile ? (
            <>
              {/* Profile Header */}
              <motion.div 
                className="p-6 border-b border-[#1a2332]/50 relative z-20"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <div className="flex items-center space-x-4">
                  <img
                    src={getProfilePictureUrl(selectedProfile.username, selectedProfile.profile_pic_url, 64)}
                    alt={selectedProfile.username}
                    className="w-16 h-16 rounded-full border-2 border-[#243447] object-cover"
                    onError={(e) => handleImageError(e, selectedProfile.username)}
                  />
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <h2 className="text-2xl font-bold text-white">@{selectedProfile.username}</h2>
                      {selectedProfile.is_verified ? (
                        <div className="w-6 h-6 bg-[#0f1419] border border-[#00d9ff] rounded-full flex items-center justify-center">
                          <span className="text-[#00d9ff] text-sm">✓</span>
                        </div>
                      ) : null}
                    </div>
                    {selectedProfile.profile_name && (
                      <p className="text-[#8b9bb3] text-lg">{selectedProfile.profile_name}</p>
                    )}
                    {selectedProfile.bio && (
                      <p className="text-[#8b9bb3] text-sm mt-1">{selectedProfile.bio}</p>
                    )}
                  </div>
                  <motion.a
                    href={`https://instagram.com/${selectedProfile.username}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center space-x-2 px-4 py-2 bg-[#00d9ff]/20 hover:bg-[#00d9ff]/30 text-[#00d9ff] border border-[#00d9ff]/30 rounded-lg transition-all"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span className="text-sm font-medium">View Profile</span>
                  </motion.a>
                </div>
              </motion.div>

              {/* Stats Cards */}
              <motion.div 
                className="p-6 relative z-20"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <motion.div 
                    className="bg-[#1a2332]/60 backdrop-blur-sm rounded-xl p-4 border border-[#243447]/50 relative overflow-hidden"
                    whileHover={{ y: -2, boxShadow: '0 8px 32px rgba(0, 217, 255, 0.1)' }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent"></div>
                    <div className="flex items-center justify-between relative z-10">
                      <div>
                        <p className="text-[#8b9bb3] text-sm font-medium mb-1">Followers</p>
                        <p className="text-2xl font-bold text-white">
                          {formatNumber(selectedProfile.followers_count)}
                        </p>
                      </div>
                      <Users className="w-8 h-8 text-[#00d9ff]" />
                    </div>
                  </motion.div>

                  <motion.div 
                    className="bg-[#1a2332]/60 backdrop-blur-sm rounded-xl p-4 border border-[#243447]/50 relative overflow-hidden"
                    whileHover={{ y: -2, boxShadow: '0 8px 32px rgba(0, 217, 255, 0.1)' }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent"></div>
                    <div className="flex items-center justify-between relative z-10">
                      <div>
                        <p className="text-[#8b9bb3] text-sm font-medium mb-1">Following</p>
                        <p className="text-2xl font-bold text-white">
                          {formatFollowingCount(selectedProfile.following_count)}
                        </p>
                      </div>
                      <UserCheck className="w-8 h-8 text-[#00d9ff]" />
                    </div>
                  </motion.div>

                  <motion.div 
                    className="bg-[#1a2332]/60 backdrop-blur-sm rounded-xl p-4 border border-[#243447]/50 relative overflow-hidden"
                    whileHover={{ y: -2, boxShadow: '0 8px 32px rgba(0, 217, 255, 0.1)' }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent"></div>
                    <div className="flex items-center justify-between relative z-10">
                      <div>
                        <p className="text-[#8b9bb3] text-sm font-medium mb-1">Posts</p>
                        <p className="text-2xl font-bold text-white">
                          {formatNumber(selectedProfile.posts_count)}
                        </p>
                      </div>
                      <Eye className="w-8 h-8 text-[#00d9ff]" />
                    </div>
                  </motion.div>

                </div>

                {/* Key Insights Panel */}
                {profiles.length > 0 && (
                  <div className="mt-6 grid grid-cols-1 lg:grid-cols-4 gap-4">
                    {/* Top Followers */}
                    <div className="bg-[#1a2332]/50 border border-[#243447]/50 rounded-xl p-4 backdrop-blur-sm">
                      <p className="text-[#8b9bb3] text-xs mb-1">Top Followers</p>
                      {topFollowers && (
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2 min-w-0">
                            <img
                              src={getProfilePictureUrl(topFollowers.username, topFollowers.profile_pic_url, 24)}
                              className="w-6 h-6 rounded-full border border-[#243447] object-cover"
                              onError={(e) => handleImageError(e as any, topFollowers.username)}
                              alt={topFollowers.username}
                            />
                            <span className="text-white text-sm truncate">@{topFollowers.username}</span>
                          </div>
                          <span className="text-white text-sm font-semibold">{formatNumber(topFollowers.followers_count)}</span>
                        </div>
                      )}
                    </div>

                    {/* Top Following */}
                    <div className="bg-[#1a2332]/50 border border-[#243447]/50 rounded-xl p-4 backdrop-blur-sm">
                      <p className="text-[#8b9bb3] text-xs mb-1">Top Following</p>
                      {topFollowing && (
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2 min-w-0">
                            <img
                              src={getProfilePictureUrl(topFollowing.username, topFollowing.profile_pic_url, 24)}
                              className="w-6 h-6 rounded-full border border-[#243447] object-cover"
                              onError={(e) => handleImageError(e as any, topFollowing.username)}
                              alt={topFollowing.username}
                            />
                            <span className="text-white text-sm truncate">@{topFollowing.username}</span>
                          </div>
                          <span className="text-white text-sm font-semibold">{formatNumber(topFollowing.following_count)}</span>
                        </div>
                      )}
                    </div>

                    {/* Most Posts */}
                    <div className="bg-[#1a2332]/50 border border-[#243447]/50 rounded-xl p-4 backdrop-blur-sm">
                      <p className="text-[#8b9bb3] text-xs mb-1">Most Posts</p>
                      {topPosts && (
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2 min-w-0">
                            <img
                              src={getProfilePictureUrl(topPosts.username, topPosts.profile_pic_url, 24)}
                              className="w-6 h-6 rounded-full border border-[#243447] object-cover"
                              onError={(e) => handleImageError(e as any, topPosts.username)}
                              alt={topPosts.username}
                            />
                            <span className="text-white text-sm truncate">@{topPosts.username}</span>
                          </div>
                          <span className="text-white text-sm font-semibold">{formatNumber(topPosts.posts_count)}</span>
                        </div>
                      )}
                    </div>

                    {/* Removed fourth placeholder card */}
                  </div>
                )}
              </motion.div>

              {/* Charts Container */}
              <motion.div 
                className="flex-1 p-6 relative z-20 overflow-y-auto"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.6 }}
              >
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Following Comparison Chart */}
                  <div className="bg-[#1a2332]/60 backdrop-blur-sm rounded-xl p-4 border border-[#243447]/50 min-h-[400px] relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/3 to-transparent"></div>
                    <div className="flex items-center justify-between mb-4 relative z-10">
                      <h3 className="text-lg font-bold text-white">{metricLabel} Comparison</h3>
                      <div className="flex items-center space-x-3">
                        <select
                          value={comparisonMetric}
                          onChange={(e) => setComparisonMetric(e.target.value as any)}
                          className="px-3 py-2 bg-[#1a2332] border border-[#243447] rounded-lg text-sm text-white"
                        >
                          <option value="followers">Followers</option>
                          <option value="following">Following</option>
                          <option value="posts">Posts</option>
                        </select>
                        <div className="text-sm text-[#8b9bb3]">
                          {profiles.length > 0 ? `Top ${Math.min(profiles.length, 10)} Profiles` : 'Add Profiles to See Chart'}
                        </div>
                      </div>
                    </div>
                    
                    <div className="h-[300px] relative z-10">
                      {profiles.length === 0 ? (
                        <div className="flex items-center justify-center h-full">
                          <div className="text-center">
                            <div className="w-32 h-32 bg-[#243447] rounded-full flex items-center justify-center mx-auto mb-4">
                              <BarChart3 className="w-12 h-12 text-[#8b9bb3]" />
                            </div>
                            <p className="text-[#8b9bb3] text-sm">Add profiles to see the distribution chart</p>
                          </div>
                        </div>
                      ) : (
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={profiles
                              .sort((a, b) => {
                                if (comparisonMetric === 'followers') return b.followers_count - a.followers_count;
                                if (comparisonMetric === 'posts') return b.posts_count - a.posts_count;
                                return b.following_count - a.following_count;
                              })
                              .slice(0, 10)
                              .map((profile, index) => ({
                                name: profile.username,
                                value: comparisonMetric === 'followers' ? profile.followers_count : comparisonMetric === 'posts' ? profile.posts_count : profile.following_count,
                                rank: index + 1,
                                isPrivate: profile.is_private === 1
                              }))}
                            margin={{
                              top: 20,
                              right: 30,
                              left: 20,
                              bottom: 60,
                            }}
                          >
                            <CartesianGrid strokeDasharray="3 3" stroke="#243447" />
                            <XAxis 
                              dataKey="name" 
                              stroke="#5a6b82"
                              fontSize={12}
                              angle={-45}
                              textAnchor="end"
                              height={60}
                            />
                            <YAxis 
                              stroke="#5a6b82"
                              fontSize={12}
                              tickFormatter={(value) => formatNumber(value)}
                            />
                            <Tooltip 
                              content={({ active, payload, label }) => {
                                if (active && payload && payload.length) {
                                  const data = payload[0].payload as any;
                                  return (
                                    <div className="bg-[#1a2332] border border-[#243447] rounded-lg p-3 shadow-lg">
                                      <div className="flex items-center space-x-2 mb-2">
                                        <span className="text-white font-medium">#{data.rank}</span>
                                        <span className="text-[#00d9ff] font-bold">@{data.name}</span>
                                        {data.isPrivate && <span className="text-[#ff6b6b] text-sm">🔒</span>}
                                      </div>
                                      <div className="text-white font-bold text-lg">
                                        {formatNumber(data.value)} {metricLabel.toLowerCase()}
                                      </div>
                                    </div>
                                  );
                                }
                                return null;
                              }}
                            />
                            <Bar 
                              dataKey="value" 
                              radius={[4, 4, 0, 0]}
                            >
                              {profiles
                                .sort((a, b) => {
                                  if (comparisonMetric === 'followers') return b.followers_count - a.followers_count;
                                  if (comparisonMetric === 'posts') return b.posts_count - a.posts_count;
                                  return b.following_count - a.following_count;
                                })
                                .slice(0, 10)
                                .map((profile, index) => {
                                  let color = '#4a90e2';
                                  if (profile.is_private === 1) color = '#ff6b6b';
                                  else if (index === 0) color = '#ffd700';
                                  else if (index === 1) color = '#c0c0c0';
                                  else if (index === 2) color = '#cd7f32';
                                  return <Cell key={`cell-${index}`} fill={color} />;
                                })}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      )}
                    </div>
                    
                    {/* Table moved to a separate right column */}
                  </div>
                  {/* Right column: Simple comparison table */}
                  <div className="bg-[#1a2332]/60 backdrop-blur-sm rounded-xl p-4 border border-[#243447]/50 min-h-[400px] relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/3 to-transparent"></div>
                    <div className="flex items-center justify-between mb-4 relative z-10">
                      <h3 className="text-lg font-bold text-white">Top {metricLabel}</h3>
                      <div className="text-sm text-[#8b9bb3]">Top 10 (sorted)</div>
                    </div>
                    <div className="h-[300px] relative z-10 overflow-x-auto">
                      {profiles.length === 0 ? (
                        <div className="flex items-center justify-center h-full">
                          <div className="text-center">
                            <div className="w-32 h-32 bg-[#243447] rounded-full flex items-center justify-center mx-auto mb-4">
                              <BarChart3 className="w-12 h-12 text-[#8b9bb3]" />
                            </div>
                            <p className="text-[#8b9bb3] text-sm">Add profiles to see the table</p>
                          </div>
                        </div>
                      ) : (
                        <table className="min-w-full text-sm text-left">
                          <thead>
                            <tr className="text-[#8b9bb3]">
                              <th className="py-2 pr-4">Username</th>
                              <th className="py-2 pr-4">Followers</th>
                              <th className="py-2 pr-4">Following</th>
                              <th className="py-2 pr-4">Posts</th>
                            </tr>
                          </thead>
                          <tbody>
                            {profiles
                              .sort((a, b) => {
                                if (comparisonMetric === 'followers') return b.followers_count - a.followers_count;
                                if (comparisonMetric === 'posts') return b.posts_count - a.posts_count;
                                return b.following_count - a.following_count;
                              })
                              .slice(0, 10)
                              .map((p) => (
                                <tr key={p.id} className="border-t border-[#243447] text-white">
                                  <td className="py-2 pr-4">@{p.username}</td>
                                  <td className="py-2 pr-4">{formatNumber(p.followers_count)}</td>
                                  <td className="py-2 pr-4">{formatNumber(p.following_count)}</td>
                                  <td className="py-2 pr-4">{formatNumber(p.posts_count)}</td>
                                </tr>
                              ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Last Updated */}
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="w-16 h-16 bg-[#243447] rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="w-8 h-8 text-[#8b9bb3]" />
                </div>
                <h3 className="text-lg font-medium text-[#8b9bb3] mb-2">No Profile Selected</h3>
                <p className="text-[#5a6b82] text-sm">Select a profile from the list to view detailed analytics</p>
              </div>
            </div>
          )}
        </div>
      </div>

    </div>
  );
};

export default SplitPanelDashboard;
