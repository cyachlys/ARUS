# ARUS — Workflow Separation

## Emergency Help Request

Purpose: request actual assistance or evacuation.

1. User submits the request with relevant location/details and optional evidence photos.
2. The request is stored in `public.help_requests`.
3. Admin and SAR roles can access the rescue workflow according to RLS.
4. SAR progresses the request through the operational statuses:
   `pending` → `assigned` → `on_the_way` → `in_progress` → `handled`.
5. When enabled, SAR device GPS is shared while the dashboard is active; the User sees the latest available location and timestamp for their own request.

## Community Flood Report

Purpose: share information about flood conditions for situational awareness.

1. User submits a separate report.
2. Admin reviews it and may verify or reject it.
3. A verified report is not automatically shared with SAR.
4. Admin must explicitly share it with SAR.
5. SAR sees the verified/shared report as read-only preparedness information, not as a rescue assignment.

## Supporting information

- BMKG panel provides forecast information and must not be described as a live river-level sensor.
- Shared sensor state and thresholds are separate application data sources. Their use in a simulation does not prove that a physical IoT sensor is connected.
