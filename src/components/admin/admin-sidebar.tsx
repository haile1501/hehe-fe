import React from "react";
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Box,
  Divider,
} from "@mui/material";
import {
  Quiz as QuizIcon,
  Login as LoginIcon,
  EmojiEvents as TrophyIcon,
} from "@mui/icons-material";
import { useNavigate, useLocation } from "react-router-dom";

const drawerWidth = 230;

const menuItems = [
  {
    text: "Quản lý cuộc thi",
    icon: <QuizIcon />,
    path: "/admin/contests",
  },
  {
    text: "Trang thí sinh",
    icon: <LoginIcon />,
    path: "/contestant/login",
  },
];

export const AdminSidebar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: drawerWidth,
          boxSizing: "border-box",
          backgroundColor: "#1b4d3e",
          color: "white",
        },
      }}
    >
      <Box sx={{ p: 2.5 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
          <TrophyIcon sx={{ color: "#fbbf24" }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 900, lineHeight: 1.2 }}>
            Đấu Trường Nhi Khoa
          </Typography>
        </Box>
        <Typography variant="caption" sx={{ opacity: 0.75 }}>
          Cổng quản trị & Điều phối
        </Typography>
        <Divider sx={{ backgroundColor: "rgba(255,255,255,0.2)", mt: 2 }} />
      </Box>

      <List sx={{ px: 1 }}>
        {menuItems.map((item) => {
          const active = location.pathname.startsWith(item.path);
          return (
            <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => navigate(item.path)}
                sx={{
                  borderRadius: 2,
                  color: "white",
                  "&:hover": { backgroundColor: "rgba(255,255,255,0.12)" },
                  backgroundColor: active
                    ? "rgba(255,255,255,0.22)"
                    : "transparent",
                }}
              >
                <ListItemIcon sx={{ color: "white", minWidth: 38 }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.text}
                  primaryTypographyProps={{
                    fontSize: "0.9rem",
                    fontWeight: active ? 800 : 500,
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
    </Drawer>
  );
};
