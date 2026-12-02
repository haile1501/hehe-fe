import React from "react";
import { Box, CssBaseline } from "@mui/material";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { useLocation } from "react-router-dom";

interface AdminLayoutProps {
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const location = useLocation();
  // Give the Broadcast Director Console full horizontal screen width on a single laptop!
  const isDirectorConsole = location.pathname.includes("/admin/contests/control");

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "#f4f6f8" }}>
      <CssBaseline />
      {!isDirectorConsole && <AdminSidebar />}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          px: isDirectorConsole ? 0 : 3,
          py: isDirectorConsole ? 0 : 4,
          minWidth: 0,
        }}
      >
        {children}
      </Box>
    </Box>
  );
};
