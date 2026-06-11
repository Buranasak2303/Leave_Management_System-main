import { Router } from "express";
import * as leaveController from './leave.controller.js'

const router = Router();

//  ----------------Leave -------------------


router.post("/login", leaveController.login);
router.post("/getProgressFromView", leaveController.getProgressFromView);
router.post("/createLeave", leaveController.createLeave);



//  ----------------Leave HR -------------------
router.post("/getLeaveTypes", leaveController.getLeaveTypes);
router.post("/create", leaveController.createLeaveType);
router.post("/updateLeaveType", leaveController.updateLeaveType);
router.post("/showLeaveType", leaveController.showLeaveType);




//  ----------------Leave Info -------------------
router.post("/getInfoFromView", leaveController.getInfoFromView);
// router.post("/getInfoFromView",leaveController.getInfoFromView)





router.post("/cancle_and_approve_Leave", leaveController.cancle_and_approve_Leave);


//  ---------------HR Leave Info -------------------
router.post("/get_All_employee", leaveController.get_All_employee);
router.post("/get_HR_InfoFromView", leaveController.get_HR_InfoFromView);



//  ---------------HR_Manage_leave--------------------
// router.post("/getProgressFromView_HR",leaveController.getProgressFromView_HR);
router.post("/get_HR_LeavedataTable", leaveController.get_HR_LeavedataTable);
router.post("/updateManageLeave", leaveController.updateManageLeave);
router.post("/HR_AddLeaveType", leaveController.HR_AddLeaveType);

router.delete("/deleteLeaveType", leaveController.deleteLeaveType);

router.get("/history", leaveController.history);


export default router