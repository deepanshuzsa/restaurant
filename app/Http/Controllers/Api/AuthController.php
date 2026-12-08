<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public const PHASE1_ROLES = ['super_admin', 'restaurant_manager', 'pos_cashier', 'kitchen_chef'];

    private function dashboardRouteForRole(?string $slug): string
    {
        return match ($slug) {
            'super_admin' => '/admin/dashboard',
            'restaurant_manager' => '/manager/dashboard',
            'pos_cashier' => '/pos/terminal',
            'kitchen_chef' => '/kitchen/display',
            default => '/login',
        };
    }

    private function formatUser(User $user): array
    {
        $user->loadMissing('roles.permissions');
        $primaryRole = $user->roles->first();

        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $user->phone,
            'avatar' => $user->avatar,
            'status' => $user->status,
            'theme_preference' => $user->theme_preference,
            'last_login_at' => $user->last_login_at,
            'roles' => $user->roles->map(fn ($r) => [
                'id' => $r->id,
                'name' => $r->name,
                'slug' => $r->slug,
            ])->values(),
            'primary_role' => $primaryRole ? [
                'id' => $primaryRole->id,
                'name' => $primaryRole->name,
                'slug' => $primaryRole->slug,
            ] : null,
            'permissions' => $user->getAllPermissions(),
            'dashboard_route' => $this->dashboardRouteForRole($primaryRole?->slug),
        ];
    }

    public function login(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::with('roles')->where('email', $credentials['email'])->first();

        if (! $user || ! Hash::check($credentials['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials are incorrect.'],
            ]);
        }

        if ($user->status !== 'active') {
            return response()->json([
                'message' => 'Your account is inactive or suspended. Contact the Super Admin.',
            ], 403);
        }

        if (! $user->hasRole(self::PHASE1_ROLES)) {
            return response()->json([
                'message' => 'This portal is restricted to Phase 1 internal restaurant staff.',
            ], 403);
        }

        $user->update(['last_login_at' => now()]);
        $token = $user->createToken('erp-api-token')->plainTextToken;

        ActivityLog::create([
            'user_id' => $user->id,
            'action' => 'auth.login',
            'module' => 'auth',
            'description' => "User {$user->email} logged in",
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
            'created_at' => now(),
        ]);

        return response()->json([
            'token' => $token,
            'user' => $this->formatUser($user),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $user = $request->user();
        if ($user) {
            ActivityLog::record('auth.logout', 'auth', "User {$user->email} logged out");
            $request->user()->currentAccessToken()?->delete();
        }

        return response()->json(['message' => 'Logged out successfully.']);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json([
            'user' => $this->formatUser($request->user()),
        ]);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $user = $request->user();
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'phone' => ['nullable', 'string', 'max:30'],
            'theme_preference' => ['nullable', 'in:light,dark'],
        ]);

        $user->update($validated);
        ActivityLog::record('auth.profile_updated', 'auth', 'Updated user profile', $user);

        return response()->json([
            'message' => 'Profile updated.',
            'user' => $this->formatUser($user->fresh()),
        ]);
    }

    public function changePassword(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $user = $request->user();
        if (! Hash::check($validated['current_password'], $user->password)) {
            throw ValidationException::withMessages([
                'current_password' => ['The current password is incorrect.'],
            ]);
        }

        $user->update(['password' => Hash::make($validated['password'])]);
        ActivityLog::record('auth.password_changed', 'auth', 'Changed account password', $user);

        return response()->json(['message' => 'Password changed successfully.']);
    }

    public function updateTheme(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'theme_preference' => ['required', 'in:light,dark'],
        ]);
        $request->user()->update($validated);

        return response()->json(['theme_preference' => $validated['theme_preference']]);
    }

    public function forgotPassword(Request $request): JsonResponse
    {
        $request->validate(['email' => ['required', 'email']]);
        // In production, dispatch Password::sendResetLink; return generic success for security.
        return response()->json([
            'message' => 'If an account matches that email, password reset instructions have been issued.',
        ]);
    }

    public function resetPassword(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email', 'exists:users,email'],
            'token' => ['required', 'string'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $user = User::where('email', $validated['email'])->firstOrFail();
        $user->update(['password' => Hash::make($validated['password'])]);

        return response()->json(['message' => 'Password has been reset successfully.']);
    }
}
