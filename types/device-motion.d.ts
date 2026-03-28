declare global {
  interface DeviceMotionEvent {
    /** iOS Safari permission helper (instance is rarely used; constructor form is primary). */
    requestPermission?: () => Promise<PermissionState>;
  }
}

export type {};
