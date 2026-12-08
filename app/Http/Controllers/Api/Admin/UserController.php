<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = User::with('roles:id,name,slug')->latest();

        if ($request->filled('search')) {
            $s = $request->string('search');
            $query->where(fn ($q) => $q
                ->where('name', 'like', "%{$s}%")
                ->orWhere('email', 'like', "%{$s}%")
                ->orWhere('phone', 'like', "%{$s}%"));
        }

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        if ($request->filled('role')) {
            $roleSlug = $request->string('role');
            $query->whereHas('roles', fn ($q) => $q->where('slug', $roleSlug));
        }

        return response()->json($query->paginate(15));
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'unique:users,email'],
            'phone' => ['nullable', 'string', 'max:30'],
            'password' => ['required', 'string', 'min:8'],
            'status' => ['required', 'in:active,inactive,suspended'],
            'role_id' => ['required', 'exists:roles,id'],
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'] ?? null,
            'password' => Hash::make($validated['password']),
            'status' => $validated['status'],
        ]);

        $user->roles()->sync([$validated['role_id']]);
        ActivityLog::record('user.created', 'users', "Created user {$user->email}", $user);

        return response()->json([
            'message' => 'User created successfully.',
            'user' => $user->load('roles:id,name,slug'),
        ], 201);
    }

    public function show(User $user): JsonResponse
    {
        $activities = ActivityLog::where('user_id', $user->id)->latest('created_at')->limit(15)->get();

        return response()->json([
            'user' => $user->load('roles:id,name,slug'),
            'activities' => $activities,
        ]);
    }

    public function update(Request $request, User $user): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', Rule::unique('users', 'email')->ignore($user->id)],
            'phone' => ['nullable', 'string', 'max:30'],
            'status' => ['required', 'in:active,inactive,suspended'],
            'role_id' => ['required', 'exists:roles,id'],
        ]);

        $old = $user->only(['name', 'email', 'status']);
        $user->update([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'] ?? null,
            'status' => $validated['status'],
        ]);

        $user->roles()->sync([$validated['role_id']]);
        ActivityLog::record('user.updated', 'users', "Updated user {$user->email}", $user, $old, $validated);

        return response()->json([
            'message' => 'User updated successfully.',
            'user' => $user->load('roles:id,name,slug'),
        ]);
    }

    public function resetPassword(Request $request, User $user): JsonResponse
    {
        $validated = $request->validate([
            'password' => ['required', 'string', 'min:8'],
        ]);

        $user->update(['password' => Hash::make($validated['password'])]);
        ActivityLog::record('user.password_reset', 'users', "Reset password for {$user->email}", $user);

        return response()->json(['message' => 'User password reset successfully.']);
    }

    public function destroy(User $user): JsonResponse
    {
        if ($user->id === auth()->id()) {
            return response()->json(['message' => 'You cannot delete your own account.'], 422);
        }

        $user->update(['status' => 'inactive']);
        $user->delete();
        ActivityLog::record('user.deleted', 'users', "Deactivated/deleted user {$user->email}", $user);

        return response()->json(['message' => 'User deactivated successfully.']);
    }
}
