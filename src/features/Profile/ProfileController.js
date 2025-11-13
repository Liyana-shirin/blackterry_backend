const User = require ('../User/UserModel')
const Address = require('../Address/Address.Controller')

exports.getProfile = async (req,res) => {
    try {
        const userId = req.user.userId;
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({message:"user not found"});

        }
    res.status(200).json({
            user: {
                id: user._id,
                name: user.name,
                phone: user.phone,
            },
        });
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
};

exports.updateProfile = async (req,res) =>{
    const userId = req.user.userId;
    const {name,email} = req.body;
    try{
        const user = await User.findById(userId);
        if (!user){
            return res.status(404).json({message :"user not found"});
        }
  await user.save();

        res.status(200).json({
            message: "Profile updated successfully",
            user: {
                id: user._id, 
                name: user.name,
                email: user.email,
            },
        });
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
};
