import { Navigate } from 'react-router-dom';

function ProtectedRoute({children, roleRequired}){
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");


    if(!token){
        return <Navigate to="/" replace />;
    }

    //If roleRequired is specified, check if user has the required role
    if(roleRequired && role !== roleRequired){
        return <Navigate to="/dashboard" replace />;
    }

    return children;
}

export default ProtectedRoute;