import React, { useState, useRef, useEffect } from "react";
import { FaBell, FaChevronDown, FaMoon, FaSun } from "react-icons/fa";
import { HiOutlineLogout, HiUser, HiHome } from "react-icons/hi";
import { useNavigate } from "react-router-dom";
import io from "socket.io-client";
import "./Header.css";
import { useDispatch } from "react-redux";
import { useLogoutMutation } from "../../Redux/api/userApi";
import { useSelector } from "react-redux";
import { userNotExist } from "../../Redux/reducers/userReducer";
import { toast } from "react-toastify";
import { useGetEmployeeNotificationsQuery, useLazyGetEmployeeNotificationsQuery } from "../../Redux/api/notificationApi";
import { API_ORIGIN } from "../../constants/apiOrigin.js";
import { useTheme } from "../../ThemeContext/ThemeContext";

const Header = ({ pageTitle }) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const [greeting, setGreeting] = useState("");
  const [notificationCount, setNotificationCount] = useState(0);

  const { user } = useSelector((state) => state.userReducer);
  // console.log("user : ", user._id);
  const [logout] = useLogoutMutation();
  const dispatch = useDispatch();
  const { theme, toggleTheme } = useTheme();

  const [getNotification] = useLazyGetEmployeeNotificationsQuery();
  const {data : notificationData} = useGetEmployeeNotificationsQuery();

  // Websocket connection
    useEffect(() => {
      const socket = io(API_ORIGIN, {withCredentials : true});
      
      // console.log("socket : ", socket);
      // console.log("socket id : ", socket.id);

      // Join room
      if (user?._id) {
        // console.log("joining room of user id : ", user._id);
        socket.emit("joinRoom", user._id);
      }
  
      // Listen for notification
      socket.on("receiveNotification", async (notification) => {
        // console.log("recieved notification : ", notification);
        await getNotification().unwrap();
        setNotificationCount((prevCount) =>  prevCount + 1);
      });
  
      return () => {
        socket.disconnect();
      };
    }, [user, getNotification]);

    

  // Handling notification count
  useEffect(() => {
    if(!notificationData){
      setNotificationCount(0);
    }
    else{
      let count = 0;
      notificationData?.notifications?.forEach((notification) => {
        if(notification.status === "unread"){
          count++;
        }
      })
      setNotificationCount(count);
    }
  },[notificationData])

  const handleLogout = async () => {
    await logout();
    dispatch(userNotExist());
    navigate("/login"); // ✅ Redirect to login page after logout
    toast.success("logged-out")
  };

  const handleNavigation = (path) => {
    navigate(path);
    setIsDropdownOpen(false);
  };
  useEffect(() => {
    const currentHour = new Date().getHours();
    if (currentHour < 12) {
      setGreeting("Good Morning");
    } else if (currentHour < 18) {
      setGreeting("Good Afternoon");
    } else {
      setGreeting("Good Evening");
    }
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className={`topBar relative h-full`}>
      {/* Backdrop Blur Overlay when dropdown is open */}
      {isDropdownOpen && (
        <div
          className="fixed inset-0 backdrop-blur-md z-10"
          onClick={() => setIsDropdownOpen(false)}
        ></div>
      )}

      {/* Header Section */}
      <div className="headerTopBar flex justify-between items-center relative z-20 MainHeader ">
        {/* Page Title & Greeting */}
        <div className="flex flex-col pt-3">
          <h2 className="text-xl font-semibold HeadingText">{pageTitle}</h2>
          <p className="text-sm HeadingGreeting">{greeting}</p>
        </div>

        {/* Notifications, theme toggle & user */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="relative theme-header-icon-btn"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? (
              <FaSun className="text-lg theme-header-icon-svg" />
            ) : (
              <FaMoon className="text-lg theme-header-icon-svg" />
            )}
          </button>

          {/* Notification Bell */}
          <button
            className="relative theme-header-icon-btn notifications"
            aria-label="Notifications"
            onClick={() => handleNavigation("/notification")}
          >
            {notificationCount > 0 && <span className="notification-tag">{notificationCount}</span>}
            <FaBell className="text-xl cursor-pointer max-[330px]:text-[15px] notification theme-header-icon-svg" />
          </button>

          {/* User Profile Dropdown */}
          <div
            ref={dropdownRef}
            className="relative theme-header-profile-wrap profileContainer "
          >
            
            <button
              className="flex items-center gap-2 p-2 content-center h-12 rounded-lg cursor-pointer hover:shadow-md transition avataruse theme-header-trigger"
              onClick={() => setIsDropdownOpen((prev) => !prev)}
              aria-expanded={isDropdownOpen}
            >
              {/* Avatar */}
              <img
                src={user.profileImg}
                alt="User Avatar"
                className="w-10 h-10 rounded-full"
              />

              

              <div className="max-md:hidden md:flex flex-col justify-center Robert">
                <span className="font-medium text-base leading-none mb-2">
                  {user.username}
                </span>
                <span className="designationmd theme-header-sub muted">
                  {user.role}
                </span>
              </div>

              {/* Dropdown Arrow */}
              <FaChevronDown className="theme-header-chevron" />
            </button>

            {/* Dropdown Menu */}
            {isDropdownOpen && (
              <div className="absolute theme-dropdown-panel right-0 top-full mt-2 w-48 rounded-lg shadow-lg py-2 z-30 max-w-[90vw]">
                <ul className="space-y-1 dropul">
                  <li
                    onClick={() => handleNavigation(`/profile/${user._id}`)}
                    className="px-3 py-2 flex items-center gap-2 cursor-pointer theme-dropdown-item dropli"
                  >
                    <HiUser className="theme-header-icon-svg" />
                    <span className="text-sm">My Profile</span>
                  </li>
                  <li
                    className="px-3 py-2 flex items-center gap-2 cursor-pointer theme-dropdown-danger"
                    onClick={handleLogout}
                  >
                    <HiOutlineLogout className="text-red-500" />
                    <span className="text-sm">Logout</span>
                  </li>
                  <li
                    className="px-3 py-2 flex items-center gap-2 cursor-pointer theme-dropdown-item dropli"
                    onClick={() => {
                      if (user.role === "Employee") {
                        handleNavigation("user-dashboard");
                      } else {
                        handleNavigation("/");
                      }
                    }}
                  >
                    <HiHome className="theme-header-icon-svg" />
                    <span className="text-sm">Back to Dashboard</span>
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Header;
