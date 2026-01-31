# Better Error Handling and Feedback

## Priority: Must Have

## Problem
When save operations fail, the feedback may be unclear or errors may go unnoticed. During onboarding, silent failures can cause data loss and frustration.

## Current State
- `MenuEditorCanvas.tsx` has basic error state and save status indicator
- Error banner shows at top when `error` state is set
- Save status shows: "Saving...", "Saved", "Error"
- Some operations may not properly set error state on failure

## Expected Behavior
1. All API failures show clear, actionable error messages
2. Errors persist until dismissed (don't auto-hide)
3. Retry option for failed operations
4. Specific error messages (not just "Failed to save")
5. Network offline detection
6. Unsaved changes warning before leaving page

## Technical Details

### Files to Modify
- `components/admin/menu-editor/MenuEditorCanvas.tsx`

### Areas to Audit for Error Handling

**1. Restaurant Updates (`saveRestaurant` function, ~line 261)**
- Currently catches error and sets generic message
- Should parse API response for specific error

**2. Banner Upload (`handleBannerUpload`, ~line 300)**
- Throws error but caller may not catch it
- Need try/catch wrapper where called

**3. Item Operations**
- `handleDeleteItem` (~line 556) - has try/catch
- `handleDuplicateItem` (~line 578) - has try/catch
- `handleUpdateItemField` (~line 607) - has try/catch
- `handleItemImageChange` (~line 650) - has try/catch
- `handleSaveItem` (~line 692) - throws, needs wrapper

**4. Category Operations**
- `handleUpdateCategoryName` (~line 456) - no error handling on batch update
- `handleDeleteCategory` (~line 489) - no error handling on batch update

**5. Undo Operations (`handleUndo`, ~line 340)**
- API calls but no error handling

### Implementation

**1. Enhanced Error State**
```typescript
interface EditorError {
  id: string
  message: string
  action?: string        // What failed: "save_item", "upload_image", etc.
  retryFn?: () => void   // Function to retry the operation
  timestamp: Date
}

const [errors, setErrors] = useState<EditorError[]>([])

const addError = (message: string, action?: string, retryFn?: () => void) => {
  setErrors(prev => [...prev, {
    id: crypto.randomUUID(),
    message,
    action,
    retryFn,
    timestamp: new Date()
  }])
}

const dismissError = (id: string) => {
  setErrors(prev => prev.filter(e => e.id !== id))
}
```

**2. Error Toast Component**
```tsx
function ErrorToast({ error, onDismiss, onRetry }: {
  error: EditorError
  onDismiss: () => void
  onRetry?: () => void
}) {
  return (
    <div className="bg-red-500 text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-3">
      <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <span className="flex-1">{error.message}</span>
      {onRetry && (
        <button onClick={onRetry} className="px-2 py-1 bg-white/20 rounded hover:bg-white/30">
          Retry
        </button>
      )}
      <button onClick={onDismiss} className="hover:bg-white/20 rounded p-1">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  )
}
```

**3. Unsaved Changes Warning**
```typescript
// Add beforeunload listener
useEffect(() => {
  const handleBeforeUnload = (e: BeforeUnloadEvent) => {
    if (hasUnsavedChanges) {
      e.preventDefault()
      e.returnValue = ''
    }
  }
  window.addEventListener('beforeunload', handleBeforeUnload)
  return () => window.removeEventListener('beforeunload', handleBeforeUnload)
}, [hasUnsavedChanges])
```

**4. Network Offline Detection**
```typescript
const [isOnline, setIsOnline] = useState(navigator.onLine)

useEffect(() => {
  const handleOnline = () => setIsOnline(true)
  const handleOffline = () => setIsOnline(false)
  window.addEventListener('online', handleOnline)
  window.addEventListener('offline', handleOffline)
  return () => {
    window.removeEventListener('online', handleOnline)
    window.removeEventListener('offline', handleOffline)
  }
}, [])

// Show offline banner when !isOnline
```

**5. Specific Error Messages**
```typescript
// Instead of:
setError('Failed to save changes')

// Do:
const res = await fetch(...)
if (!res.ok) {
  const data = await res.json().catch(() => ({}))
  addError(
    data.error || `Failed to save: ${res.status} ${res.statusText}`,
    'save_restaurant',
    () => saveRestaurant(updates)  // retry function
  )
}
```

### Error Scenarios to Handle

| Operation | Error Message |
|-----------|---------------|
| Save restaurant | "Failed to save restaurant info. Check your connection and try again." |
| Upload banner | "Failed to upload banner image. File may be too large or invalid format." |
| Delete item | "Failed to delete [item name]. Please try again." |
| Update item | "Failed to save changes to [item name]." |
| Upload item image | "Failed to upload image. Max size is 5MB." |
| Reorder items | "Failed to save new order. Please try again." |
| Network offline | "You're offline. Changes will save when you reconnect." |

## Acceptance Criteria
- [ ] All API calls have proper try/catch error handling
- [ ] Error messages are specific and actionable
- [ ] Errors show in toast/banner with dismiss button
- [ ] Retry button appears for retryable errors
- [ ] Errors don't auto-dismiss (user must acknowledge)
- [ ] "Unsaved changes" warning when leaving page with pending changes
- [ ] Offline state shows clear indicator
- [ ] Multiple errors can stack (don't overwrite each other)
