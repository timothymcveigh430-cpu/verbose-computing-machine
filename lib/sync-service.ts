import { createClient, isSupabaseConfigured } from "@/lib/supabase/client"

const STORAGE_KEY = "chase_banking_data"
const SYNC_KEY = "chase_banking_last_sync"
const PROFILE_PIC_KEY = "chase_profile_picture"
const SESSION_KEY = "chase_session_data"
const LOGIN_STATE_KEY = "chase_login_state"
const APP_SETTINGS_KEY = "chase_app_settings"
const NOTIFICATION_PREFERENCES_KEY = "chase_notification_preferences"
const LINKED_DEVICES_KEY = "chase_linked_devices"

export interface SyncStatus {
  lastSynced: string | null
  isOnline: boolean
  isSyncing: boolean
}

// Storage change listeners for cross-tab sync
type StorageListener = (data: any) => void
const storageListeners: StorageListener[] = []

export function addStorageListener(listener: StorageListener): () => void {
  storageListeners.push(listener)
  return () => {
    const index = storageListeners.indexOf(listener)
    if (index > -1) storageListeners.splice(index, 1)
  }
}

// Initialize cross-tab synchronization
export function initCrossTabSync(): void {
  if (typeof window === "undefined") return
  
  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY && event.newValue) {
      try {
        const newData = JSON.parse(event.newValue)
        storageListeners.forEach(listener => listener(newData))
      } catch (e) {
        // Ignore parse errors
      }
    }
  })
}

// Get data from localStorage
export function getLocalData(): any | null {
  if (typeof window === "undefined") return null
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    const profilePic = localStorage.getItem(PROFILE_PIC_KEY)
    const parsed = saved ? JSON.parse(saved) : null
    
    // Merge profile picture if exists
    if (parsed && profilePic && parsed.userProfile) {
      parsed.userProfile.avatar = profilePic
    }
    
    return parsed
  } catch (error) {
    console.error("Failed to get local data:", error)
    return null
  }
}

// Save data to localStorage with immediate persistence
export function saveLocalData(data: any): void {
  if (typeof window === "undefined") return
  try {
    const dataToSave = {
      ...data,
      savedAt: new Date().toISOString(),
    }
    
    // Save profile picture separately to handle large base64 images
    if (data.userProfile?.avatar && data.userProfile.avatar.startsWith('data:')) {
      localStorage.setItem(PROFILE_PIC_KEY, data.userProfile.avatar)
      // Remove avatar from main data to prevent quota issues
      const mainData = { ...dataToSave }
      if (mainData.userProfile) {
        mainData.userProfile = { ...mainData.userProfile, avatar: PROFILE_PIC_KEY }
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(mainData))
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave))
    }
    
    // Note: Storage events only fire for OTHER tabs/windows, not the same one
    // So we don't need to dispatch manually - the native storage event handles cross-tab sync
  } catch (error) {
    console.error("Failed to save local data:", error)
    // If quota exceeded, try to save without some large data
    try {
      const minimalData = {
        ...data,
        savedAt: new Date().toISOString(),
      }
      // Remove avatar from userProfile if it's causing issues
      if (minimalData.userProfile?.avatar?.startsWith('data:')) {
        localStorage.setItem(PROFILE_PIC_KEY, minimalData.userProfile.avatar)
        minimalData.userProfile.avatar = PROFILE_PIC_KEY
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(minimalData))
    } catch (e) {
      console.error("Failed to save minimal data:", e)
    }
  }
}

// Save profile picture separately
export function saveProfilePicture(base64Image: string): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(PROFILE_PIC_KEY, base64Image)
  } catch (error) {
    console.error("Failed to save profile picture:", error)
  }
}

// Get profile picture
export function getProfilePicture(): string | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem(PROFILE_PIC_KEY)
}

// Save login state
export function saveLoginState(isLoggedIn: boolean, username?: string): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(LOGIN_STATE_KEY, JSON.stringify({
      isLoggedIn,
      username,
      timestamp: new Date().toISOString()
    }))
  } catch (error) {
    console.error("Failed to save login state:", error)
  }
}

// Get login state
export function getLoginState(): { isLoggedIn: boolean; username?: string } | null {
  if (typeof window === "undefined") return null
  try {
    const saved = localStorage.getItem(LOGIN_STATE_KEY)
    return saved ? JSON.parse(saved) : null
  } catch (error) {
    return null
  }
}

// Save session data
export function saveSessionData(sessionData: any): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify({
      ...sessionData,
      savedAt: new Date().toISOString()
    }))
  } catch (error) {
    console.error("Failed to save session data:", error)
  }
}

// Get session data
export function getSessionData(): any | null {
  if (typeof window === "undefined") return null
  try {
    const saved = localStorage.getItem(SESSION_KEY)
    return saved ? JSON.parse(saved) : null
  } catch (error) {
    return null
  }
}

// Save app settings preferences
export function saveAppSettingsPreferences(settings: any): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(APP_SETTINGS_KEY, JSON.stringify({
      ...settings,
      savedAt: new Date().toISOString()
    }))
  } catch (error) {
    console.error("Failed to save app settings preferences:", error)
  }
}

// Get app settings preferences
export function getAppSettingsPreferences(): any | null {
  if (typeof window === "undefined") return null
  try {
    const saved = localStorage.getItem(APP_SETTINGS_KEY)
    return saved ? JSON.parse(saved) : null
  } catch (error) {
    return null
  }
}

// Save notification preferences
export function saveNotificationPreferences(prefs: any): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(NOTIFICATION_PREFERENCES_KEY, JSON.stringify({
      ...prefs,
      savedAt: new Date().toISOString()
    }))
  } catch (error) {
    console.error("Failed to save notification preferences:", error)
  }
}

// Get notification preferences
export function getNotificationPreferences(): any | null {
  if (typeof window === "undefined") return null
  try {
    const saved = localStorage.getItem(NOTIFICATION_PREFERENCES_KEY)
    return saved ? JSON.parse(saved) : null
  } catch (error) {
    return null
  }
}

// Save linked devices
export function saveLinkedDevices(devices: any[]): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(LINKED_DEVICES_KEY, JSON.stringify({
      devices,
      savedAt: new Date().toISOString()
    }))
  } catch (error) {
    console.error("Failed to save linked devices:", error)
  }
}

// Get linked devices
export function getLinkedDevices(): any[] | null {
  if (typeof window === "undefined") return null
  try {
    const saved = localStorage.getItem(LINKED_DEVICES_KEY)
    if (!saved) return null
    const data = JSON.parse(saved)
    return data.devices || null
  } catch (error) {
    return null
  }
}

// Get last sync time
export function getLastSyncTime(): string | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem(SYNC_KEY)
}

// Set last sync time
export function setLastSyncTime(time: string): void {
  if (typeof window === "undefined") return
  localStorage.setItem(SYNC_KEY, time)
}

// Sync data to Supabase (cloud)
export async function syncToCloud(email: string, data: any): Promise<boolean> {
  if (!isSupabaseConfigured()) {
    return false
  }

  try {
    const supabase = createClient()
    if (!supabase) {
      return false
    }

    const dataToSync = {
      ...data,
      savedAt: new Date().toISOString(),
    }

    const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error("Sync timeout")), 10000))

    const syncPromise = (async () => {
      // Use maybeSingle() instead of single() to avoid errors when no record exists
      const { data: existing, error: fetchError } = await supabase
        .from("banking_data")
        .select("id, updated_at")
        .eq("user_email", email)
        .maybeSingle()

      if (fetchError) {
        console.log("Error checking existing record:", fetchError)
        return false
      }

      if (existing) {
        // Update existing record
        const { error: updateError } = await supabase
          .from("banking_data")
          .update({ data: dataToSync, updated_at: new Date().toISOString() })
          .eq("user_email", email)

        if (updateError) {
          console.log("Error updating record:", updateError)
          return false
        }
      } else {
        // Insert new record - wrap in try/catch to handle race condition
        const { error: insertError } = await supabase
          .from("banking_data")
          .insert({ user_email: email, data: dataToSync })

        // If insert fails with duplicate key (race condition), try update instead
        if (insertError) {
          if (insertError.code === "23505") {
            // Duplicate key error - try update instead
            const { error: updateError } = await supabase
              .from("banking_data")
              .update({ data: dataToSync, updated_at: new Date().toISOString() })
              .eq("user_email", email)

            if (updateError) {
              console.log("Error updating after duplicate:", updateError)
              return false
            }
          } else {
            console.log("Error inserting record:", insertError)
            return false
          }
        }
      }

      setLastSyncTime(new Date().toISOString())
      return true
    })()

    const result = (await Promise.race([syncPromise, timeoutPromise])) as boolean
    return result
  } catch (error) {
    console.log("Sync skipped (offline or network issue)")
    return false
  }
}

// Fetch data from Supabase (cloud)
export async function fetchFromCloud(email: string): Promise<any | null> {
  if (!isSupabaseConfigured()) {
    return null
  }

  try {
    const supabase = createClient()
    if (!supabase) {
      return null
    }

    const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error("Fetch timeout")), 10000))

    const fetchPromise = (async () => {
      const { data, error } = await supabase
        .from("banking_data")
        .select("data, updated_at")
        .eq("user_email", email)
        .maybeSingle()

      if (error) {
        console.log("Error fetching from cloud:", error)
        return null
      }

      return data?.data || null
    })()

    const result = await Promise.race([fetchPromise, timeoutPromise])
    return result
  } catch (error) {
    console.log("Fetch skipped (offline or network issue)")
    return null
  }
}

// Merge local and cloud data (cloud wins if newer, but preserves local changes)
export function mergeData(localData: any, cloudData: any): any {
  if (!localData && !cloudData) return null
  if (!localData) return cloudData
  if (!cloudData) return localData

  const localTime = new Date(localData.savedAt || 0).getTime()
  const cloudTime = new Date(cloudData.savedAt || 0).getTime()

  // Use newer data, but merge transactions and activities to not lose any
  if (cloudTime > localTime) {
    return {
      ...cloudData,
      // Merge transactions - combine and dedupe by ID
      transactions: mergeArrayById(localData.transactions || [], cloudData.transactions || []),
      // Merge recent activity
      recentActivity: mergeArrayById(localData.recentActivity || [], cloudData.recentActivity || []),
      // Merge notifications
      notifications: mergeArrayById(localData.notifications || [], cloudData.notifications || []),
      savedAt: cloudData.savedAt,
    }
  } else {
    return {
      ...localData,
      transactions: mergeArrayById(localData.transactions || [], cloudData.transactions || []),
      recentActivity: mergeArrayById(localData.recentActivity || [], cloudData.recentActivity || []),
      notifications: mergeArrayById(localData.notifications || [], cloudData.notifications || []),
      savedAt: localData.savedAt,
    }
  }
}

// Helper to merge arrays by ID
function mergeArrayById(arr1: any[], arr2: any[]): any[] {
  const map = new Map()

  // Add all items from arr2 first
  arr2.forEach((item) => {
    if (item.id) map.set(item.id, item)
  })

  // Add items from arr1, overwriting if they have same ID but newer date
  arr1.forEach((item) => {
    if (item.id) {
      const existing = map.get(item.id)
      if (!existing) {
        map.set(item.id, item)
      } else {
        // Keep the newer one
        const existingTime = new Date(existing.date || existing.createdAt || 0).getTime()
        const newTime = new Date(item.date || item.createdAt || 0).getTime()
        if (newTime > existingTime) {
          map.set(item.id, item)
        }
      }
    }
  })

  return Array.from(map.values())
}

// Full sync operation
export async function performSync(
  email: string,
  localData: any,
): Promise<{ success: boolean; mergedData: any | null }> {
  try {
    // First, save current local data to cloud
    await syncToCloud(email, localData)

    // Then fetch cloud data (might have updates from other devices)
    const cloudData = await fetchFromCloud(email)

    // Merge the data
    const mergedData = mergeData(localData, cloudData)

    // Save merged data to both local and cloud
    if (mergedData) {
      saveLocalData(mergedData)
      await syncToCloud(email, mergedData)
    }

    return { success: true, mergedData }
  } catch (error) {
    console.error("Sync failed:", error)
    return { success: false, mergedData: null }
  }
}
