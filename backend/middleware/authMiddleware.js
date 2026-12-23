import jwt from "jsonwebtoken" 


export const protect = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if(!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Unauthorised: No token provided"
        })
    }

    const token = authHeader.split(" ")[1];
    try {
        const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
        req.user = { id: decoded.id}
        next()
    } catch (error) {
        return res.status(401).json({
            message: "Unauthorised: token expired or invalid"
        })
    }
}