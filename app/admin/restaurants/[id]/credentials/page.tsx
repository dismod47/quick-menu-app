'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { CopyButton } from '@/components/admin/CopyButton';
import { generateSecurePassword } from '@/lib/password';
import { generateUsername } from '@/lib/username';

interface Restaurant {
  id: number;
  name: string;
  slug: string;
}

interface RestaurantUser {
  id: number;
  username: string;
  created_at: string;
}

export default function CredentialsPage() {
  const params = useParams();
  const router = useRouter();
  const restaurantId = parseInt(params.id as string);

  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [existingUser, setExistingUser] = useState<RestaurantUser | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [generatedPassword, setGeneratedPassword] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  useEffect(() => {
    fetchRestaurantData();
  }, [restaurantId]);

  const fetchRestaurantData = async () => {
    try {
      setError(''); // Clear any previous errors

      // Fetch restaurant
      const resResponse = await fetch(`/api/admin/restaurants/${restaurantId}`);
      if (!resResponse.ok) {
        throw new Error(`Failed to fetch restaurant: ${resResponse.status}`);
      }
      const resData = await resResponse.json();
      setRestaurant(resData);

      // Check if user already exists
      const userResponse = await fetch(`/api/admin/restaurants/${restaurantId}/user`);
      if (userResponse.ok) {
        const userData = await userResponse.json();
        setExistingUser(userData);
        setUsername(userData.username);
      } else if (userResponse.status === 404) {
        // No user exists yet - this is expected for new restaurants
        // Generate default username only, NOT password
        const defaultUsername = generateUsername(resData.slug);
        setUsername(defaultUsername);
        // Don't generate password until user clicks Generate
        setPassword('');
        setGeneratedPassword('');
      } else {
        throw new Error(`Failed to check user: ${userResponse.status}`);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      setError(error instanceof Error ? error.message : 'Failed to load restaurant data');
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePassword = () => {
    const newPassword = generateSecurePassword(12);
    setPassword(newPassword);
    setGeneratedPassword(newPassword);
  };

  const handleCreateCredentials = async () => {
    setSubmitting(true);
    setError('');

    try {
      const response = await fetch('/api/admin/restaurant-users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          restaurant_id: restaurantId,
          username,
          password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create credentials');
      }

      setSuccess(true);
      setGeneratedPassword(password);
    } catch (error: any) {
      setError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegeneratePassword = async () => {
    if (!existingUser) return;

    setShowConfirmDialog(false);
    setSubmitting(true);
    setError('');

    try {
      const newPassword = generateSecurePassword(12);

      const response = await fetch(`/api/admin/restaurant-users/${existingUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: newPassword })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to regenerate password');
      }

      setPassword(newPassword);
      setGeneratedPassword(newPassword);
      setSuccess(true);
    } catch (error: any) {
      setError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!existingUser) return;

    setShowDeleteDialog(false);
    setSubmitting(true);
    setError('');

    try {
      const response = await fetch(`/api/admin/restaurant-users/${existingUser.id}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete user');
      }

      // Reset state and reload
      setExistingUser(null);
      setSuccess(false);
      fetchRestaurantData();
    } catch (error: any) {
      setError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-8">
        <div className="bg-white border border-gray-300 p-12 text-center">
          <div className="animate-spin h-12 w-12 border-4 border-gray-300 border-t-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600 text-sm uppercase tracking-wide">Loading...</p>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-8">
        <div className="bg-white border border-gray-300 p-12 text-center">
          <p className="text-red-600 font-medium text-sm uppercase tracking-wide mb-4">Error: Record Not Found</p>
          <button onClick={() => router.push('/admin/dashboard')} className="bg-gray-900 hover:bg-black text-white px-6 py-3 text-sm font-medium uppercase tracking-wide transition-colors">
            Return to System
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.push(`/admin/restaurants/${restaurantId}/menu`)}
            className="inline-flex items-center text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors mb-4"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Menu Builder
          </button>
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl p-3 shadow-lg">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{restaurant.name}</h1>
              <p className="text-gray-600">Login Credentials Management</p>
            </div>
          </div>
        </div>

        {/* Success State */}
        {success && generatedPassword && (
          <div className="card p-8 mb-8 border-2 border-green-500 fade-in">
            <div className="flex items-center space-x-3 mb-6">
              <div className="bg-green-100 rounded-full p-3">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900">
                Credentials {existingUser ? 'Regenerated' : 'Created'} Successfully!
              </h2>
            </div>

            <div className="space-y-4 mb-6">
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-5 rounded-xl border border-blue-200">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm font-semibold text-gray-600 mb-1">Username</p>
                    <p className="text-xl font-mono font-bold text-gray-900">{username}</p>
                  </div>
                  <CopyButton text={username} label="Username" />
                </div>
              </div>

              <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-5 rounded-xl border border-green-200">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm font-semibold text-gray-600 mb-1">Password</p>
                    <p className="text-xl font-mono font-bold text-gray-900">{generatedPassword}</p>
                  </div>
                  <CopyButton text={generatedPassword} label="Password" />
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 border-2 border-yellow-300 rounded-xl p-4 mb-6 flex items-start space-x-3">
              <svg className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <div>
                <p className="text-yellow-900 font-semibold">IMPORTANT: Save These Credentials</p>
                <p className="text-yellow-800 text-sm mt-1">The password will not be shown again. Make sure to copy and securely store these credentials.</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => router.push('/admin/dashboard')}
                className="flex-1 btn-success"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Done - Return to Dashboard
              </button>
              {existingUser && (
                <button
                  onClick={() => setShowConfirmDialog(true)}
                  className="flex-1 btn-primary"
                >
                  Regenerate Again
                </button>
              )}
            </div>
          </div>
        )}

        {/* Main Form */}
        {!success && (
          <div className="card p-8 fade-in">
            {error && (
              <div className="mb-6 bg-red-50 border-2 border-red-200 rounded-xl p-4 flex items-center space-x-2">
                <svg className="w-5 h-5 text-red-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-red-700 font-medium">{error}</span>
              </div>
            )}

            {existingUser ? (
              // Existing User View
              <div>
                <div className="flex items-center space-x-3 mb-6">
                  <div className="bg-blue-100 rounded-xl p-2">
                    <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">Credentials Already Created</h2>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
                  <p className="text-blue-900 text-sm">
                    <strong>Created:</strong> {new Date(existingUser.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>

                <div className="space-y-4 mb-6">
                  <div>
                    <label className="input-label">Username</label>
                    <input
                      type="text"
                      value={username}
                      disabled
                      className="input-field bg-gray-100 cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <label className="input-label">Password</label>
                    <input
                      type="password"
                      value="••••••••••••"
                      disabled
                      className="input-field bg-gray-100 cursor-not-allowed"
                    />
                    <p className="text-sm text-gray-500 mt-2 flex items-center">
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                      Password is hidden for security
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={() => setShowConfirmDialog(true)}
                    disabled={submitting}
                    className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? 'Processing...' : 'Regenerate Password'}
                  </button>
                  <button
                    onClick={() => setShowDeleteDialog(true)}
                    disabled={submitting}
                    className="flex-1 px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    Delete User Account
                  </button>
                </div>
              </div>
            ) : (
              // New User Form
              <div>
                <div className="flex items-center space-x-3 mb-6">
                  <div className="bg-amber-100 rounded-xl p-2">
                    <svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">No Credentials Yet</h2>
                    <p className="text-gray-600 text-sm">Generate login credentials for this restaurant</p>
                  </div>
                </div>

                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
                  <p className="text-amber-900 text-sm flex items-start">
                    <svg className="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    This restaurant does not have login credentials. Click Generate to create them. You will only see the password once.
                  </p>
                </div>

                {/* Show password field only after clicking Generate */}
                {password ? (
                  <>
                    <div className="space-y-5 mb-6">
                      <div>
                        <label className="input-label">Username</label>
                        <input
                          type="text"
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          className="input-field"
                          placeholder="Enter username"
                        />
                        <p className="text-sm text-gray-500 mt-2">
                          Alphanumeric, hyphens, and underscores only (3-50 characters)
                        </p>
                      </div>

                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <label className="input-label mb-0">Password</label>
                          <button
                            onClick={handleGeneratePassword}
                            className="text-sm font-semibold text-blue-600 hover:text-blue-700 flex items-center"
                          >
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                            Regenerate
                          </button>
                        </div>
                        <input
                          type="text"
                          value={password}
                          readOnly
                          className="input-field font-mono text-sm bg-green-50 border-green-200"
                        />
                        <p className="text-sm text-amber-600 mt-2 flex items-center font-medium">
                          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                          </svg>
                          Save this password now - you won&apos;t see it again after creating!
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={handleCreateCredentials}
                      disabled={submitting || !username || !password}
                      className="w-full btn-success text-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                    >
                      {submitting ? (
                        <>
                          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Creating Credentials...
                        </>
                      ) : (
                        <>
                          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Create Credentials
                        </>
                      )}
                    </button>
                  </>
                ) : (
                  // No password yet - show Generate button
                  <div className="text-center py-8">
                    <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                      <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                      </svg>
                    </div>
                    <p className="text-gray-600 mb-6">
                      Click below to generate a secure username and password for this restaurant.
                    </p>
                    <button
                      onClick={handleGeneratePassword}
                      className="btn-primary text-lg px-8"
                    >
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                      </svg>
                      Generate Credentials
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Confirmation Dialog for Regenerate */}
        {showConfirmDialog && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="card p-8 max-w-md w-full">
              <div className="flex items-center space-x-3 mb-4">
                <div className="bg-blue-100 rounded-full p-3">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-900">Regenerate Password?</h3>
              </div>
              <p className="text-gray-600 mb-6">
                This will invalidate the current password. The restaurant will need to use the new password to log in.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={handleRegeneratePassword}
                  className="flex-1 btn-primary"
                >
                  Yes, Regenerate
                </button>
                <button
                  onClick={() => setShowConfirmDialog(false)}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Confirmation Dialog for Delete */}
        {showDeleteDialog && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="card p-8 max-w-md w-full">
              <div className="flex items-center space-x-3 mb-4">
                <div className="bg-red-100 rounded-full p-3">
                  <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-900">Delete User Account?</h3>
              </div>
              <p className="text-gray-600 mb-6">
                This will permanently delete the user account. The restaurant will no longer be able to log in. You can create new credentials afterward.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={handleDeleteUser}
                  className="flex-1 px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 font-semibold transition-all"
                >
                  Yes, Delete
                </button>
                <button
                  onClick={() => setShowDeleteDialog(false)}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
