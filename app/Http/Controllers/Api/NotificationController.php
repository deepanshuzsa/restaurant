<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Notification;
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
                    ->orWhereIn('role_slug', $roleSlugs);
            })
            ->update(['is_read' => true, 'read_at' => now()]);

        return response()->json(['message' => 'All notifications marked as read.']);
    }
}
