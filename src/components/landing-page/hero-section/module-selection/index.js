import ModeSwitcherModal from "components/module-select/ModeSwitcherModal";

// Retain the existing callers while sharing the same three-market chooser.
// Navigation belongs to the chooser; close callbacks must never redirect again.
export const ModuleSelection = ({ closeModal, setOpenModuleSelection }) => (
  <ModeSwitcherModal
    open
    isGreeting
    onClose={() => {
      setOpenModuleSelection?.(false);
      closeModal?.();
    }}
  />
);
