
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ROUTES } from '../../../utility/constant';
import { isUserAuthenticated, redirectToLoginApp } from '../../../utility/authHandler';

function AuthRoutes() {
  const location = useLocation();
  const isNewTemplate = (localStorage.getItem("templateValue"));
  
  // Check authentication using the new auth handler
  const isAuth = isUserAuthenticated();

  if (!isAuth) {
    // Redirect to login app instead of non-existent login route
    redirectToLoginApp();
    return null; // Return null since redirectToLoginApp handles the navigation
  }
  
  if (isAuth && location.pathname === "/") {
    return <Navigate to={`${ROUTES.DASHBOARD}?theme=${isNewTemplate}`} replace />;
  }

  return <Outlet />;
}

export default AuthRoutes;