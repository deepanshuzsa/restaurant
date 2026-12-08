<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Notification;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $roleSlugs = $user->roles()->pluck('slug')->toArray();

        $query = Notification::query()
            ->where(function ($q) use ($user, $roleSlugs) {
                $q->where('user_id', $user->id)
                    ->orWhereIn('role_slug', $roleSlugs)
                    ->orWhere(function ($q2) {
                        $q2->whereNull('user_id')->whereNull('role_slug');
                    });
            })
            ->latest();

        $notifications = $query->limit(30)->get();
        $unreadCount = (clone $query)->where('is_read', false)->count();

        return response()->json([
            'notifications' => $notifications,
            'unread_count' => $unreadCount,
        ]);
    }

    public function markRead(Notification $notification): JsonResponse
    {
        $notification->update([
            'is_read' => true,
            'read_at' => now(),
        ]);

        return response()->json(['message' => 'Notification marked as read.']);
    }

    public function markAllRead(Request $request): JsonResponse
    {
        $user = $request->user();
        $roleSlugs = $user->roles()->pluck('slug')->toArray();

        Notification::where('is_read', false)
            ->where(function ($q) use ($user, $roleSlugs) {
                $q->where('user_id', $user->id)
                    ->orWhereIn('role_slug', $roleSlugs)
                    ->orWhere(function ($q2) {
                        $q2->whereNull('user_id')->whereNull('role_slug');
                    });
            })
            ->update(['is_read' => true, 'read_at' => now()]);

        return response()->json(['message' => 'All notifications marked as read.']);
    }

    public function adminIndex(): JsonResponse
    {
        $notifications = Notification::with('user:id,name,email')
            ->latest()
            ->limit(100)
            ->get();

        $staffUsers = User::with('roles:id,name,slug')
            ->where('status', 'active')
            ->whereHas('roles', fn ($q) => $q->whereIn('slug', AuthController::PHASE1_ROLES))
            ->orderBy('name')
            ->get(['id', 'name', 'email']);

        return response()->json([
            'notifications' => $notifications,
            'staff_users' => $staffUsers,
            'stats' => [
                'total' => Notification::count(),
                'unread' => Notification::where('is_read', false)->count(),
                'broadcasts' => Notification::whereNull('user_id')->whereNull('role_slug')->count(),
            ],
        ]);
    }

    public function adminStore(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:150'],
            'message' => ['required', 'string', 'max:1000'],
            'type' => ['nullable', 'string', 'in:announcement,info,success,warning,urgent'],
            'target_type' => ['required', 'string', 'in:all,role,user'],
            'role_slug' => ['required_if:target_type,role', 'nullable', 'string', 'exists:roles,slug'],
            'user_id' => ['required_if:target_type,user', 'nullable', 'integer', 'exists:users,id'],
        ]);

        $targetType = $validated['target_type'];
        $notification = Notification::create([
            'user_id' => $targetType === 'user' ? $validated['user_id'] : null,
            'role_slug' => $targetType === 'role' ? $validated['role_slug'] : null,
            'type' => $validated['type'] ?? 'announcement',
            'title' => $validated['title'],
            'message' => $validated['message'],
            'data' => [
                'sent_by' => $request->user()->name,
                'target_type' => $targetType,
            ],
            'is_read' => false,
        ]);

        ActivityLog::create([
            'user_id' => $request->user()->id,
            'action' => 'notification.sent',
            'module' => 'notifications',
            'description' => "Sent notification '{$notification->title}' (target: {$targetType})",
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
            'created_at' => now(),
        ]);

        $notification->load('user:id,name,email');

        return response()->json([
            'message' => 'Notification dispatched successfully.',
            'notification' => $notification,
        ], 201);
    }

    public function adminDestroy(Notification $notification): JsonResponse
    {
        $notification->delete();

        return response()->json(['message' => 'Notification deleted.']);
    }
}
