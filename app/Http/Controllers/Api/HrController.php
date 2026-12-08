<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\Employee;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class HrController extends Controller
{
    public function employees(Request $request): JsonResponse
    {
        $query = Employee::orderBy('first_name');
        if ($request->filled('search')) {
            $s = $request->string('search');
            $query->where(fn ($q) => $q
                ->where('first_name', 'like', "%{$s}%")
                ->orWhere('last_name', 'like', "%{$s}%")
                ->orWhere('employee_code', 'like', "%{$s}%")
                ->orWhere('job_role', 'like', "%{$s}%"));
        }

        $canViewSalary = $request->user()->hasPermission('employees.manage') || $request->user()->hasRole('super_admin');
        $employees = $query->get()->map(function ($emp) use ($canViewSalary) {
            if (! $canViewSalary) {
                $emp->makeHidden('salary');
            }
            return $emp;
        });

        return response()->json(['employees' => $employees]);
    }

    public function storeEmployee(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'first_name' => ['required', 'string', 'max:80'],
            'last_name' => ['required', 'string', 'max:80'],
            'email' => ['nullable', 'email'],
            'phone' => ['required', 'string', 'max:30'],
            'job_role' => ['required', 'string', 'max:100'],
            'department' => ['required', 'string', 'max:80'],
            'joining_date' => ['required', 'date'],
            'salary' => ['required', 'numeric', 'min:0'],
            'salary_type' => ['required', 'in:monthly,hourly,daily'],
            'employment_status' => ['required', 'in:active,on_leave,terminated,resigned'],
            'address' => ['nullable', 'string'],
        ]);

        $seq = (Employee::withTrashed()->max('id') ?? 0) + 1;
        $validated['employee_code'] = 'EMP-' . str_pad($seq, 3, '0', STR_PAD_LEFT);
        $emp = Employee::create($validated);

        return response()->json(['message' => 'Employee created.', 'employee' => $emp], 201);
    }

    public function updateEmployee(Request $request, Employee $employee): JsonResponse
    {
        $validated = $request->validate([
            'first_name' => ['required', 'string', 'max:80'],
            'last_name' => ['required', 'string', 'max:80'],
            'email' => ['nullable', 'email'],
            'phone' => ['required', 'string', 'max:30'],
            'job_role' => ['required', 'string', 'max:100'],
            'department' => ['required', 'string', 'max:80'],
            'joining_date' => ['required', 'date'],
            'salary' => ['required', 'numeric', 'min:0'],
            'salary_type' => ['required', 'in:monthly,hourly,daily'],
            'employment_status' => ['required', 'in:active,on_leave,terminated,resigned'],
            'address' => ['nullable', 'string'],
        ]);

        $employee->update($validated);

        return response()->json(['message' => 'Employee updated.', 'employee' => $employee]);
    }

    public function attendance(Request $request): JsonResponse
    {
        $date = $request->input('date', now()->toDateString());
        $employees = Employee::where('employment_status', 'active')
            ->with(['attendance' => fn ($q) => $q->whereDate('attendance_date', $date)])
            ->orderBy('first_name')
            ->get();

        return response()->json([
            'date' => $date,
            'records' => $employees->map(fn ($emp) => [
                'employee_id' => $emp->id,
                'employee_code' => $emp->employee_code,
                'name' => $emp->full_name,
                'job_role' => $emp->job_role,
                'department' => $emp->department,
                'attendance' => $emp->attendance->first(),
            ]),
        ]);
    }

    public function markAttendance(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'employee_id' => ['required', 'exists:employees,id'],
            'attendance_date' => ['required', 'date'],
            'status' => ['required', 'in:present,absent,late,half_day,on_leave'],
            'check_in' => ['nullable'],
            'check_out' => ['nullable'],
            'notes' => ['nullable', 'string', 'max:255'],
        ]);

        $record = Attendance::updateOrCreate(
            [
                'employee_id' => $validated['employee_id'],
                'attendance_date' => $validated['attendance_date'],
            ],
            [
                'status' => $validated['status'],
                'check_in' => $validated['check_in'] ?? null,
                'check_out' => $validated['check_out'] ?? null,
                'notes' => $validated['notes'] ?? null,
                'marked_by' => auth()->id(),
            ]
        );

        return response()->json(['message' => 'Attendance saved.', 'attendance' => $record]);
    }

    public function monthlyAttendance(Request $request): JsonResponse
    {
        $month = $request->input('month', now()->format('Y-m'));
        $employees = Employee::where('employment_status', 'active')
            ->with(['attendance' => fn ($q) => $q->where('attendance_date', 'like', "{$month}%")])
            ->get();

        $summary = $employees->map(function ($emp) {
            return [
                'employee_id' => $emp->id,
                'employee_code' => $emp->employee_code,
                'name' => $emp->full_name,
                'department' => $emp->department,
                'present' => $emp->attendance->where('status', 'present')->count(),
                'late' => $emp->attendance->where('status', 'late')->count(),
                'half_day' => $emp->attendance->where('status', 'half_day')->count(),
                'absent' => $emp->attendance->where('status', 'absent')->count(),
                'on_leave' => $emp->attendance->where('status', 'on_leave')->count(),
            ];
        });

        return response()->json(['month' => $month, 'summary' => $summary]);
    }
}
