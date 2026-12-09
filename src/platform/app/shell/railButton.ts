// The shape of one square button on the main navigation rail, shared by the shell's own buttons and by a
// module's control there (ModuleApp.shell).
import { cn } from '#studio/runtime';

export const railShape =
  'flex size-8 items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring';
export const railButton = cn(
  railShape,
  'text-sidebar-foreground transition-colors hover:bg-sidebar-foreground/5 hover:text-sidebar-accent-foreground',
);
