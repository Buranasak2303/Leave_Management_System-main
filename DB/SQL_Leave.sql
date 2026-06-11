Table Employee
CREATE TABLE `Employee` (
  `id` varchar(10) NOT NULL,
  `userName` varchar(100) DEFAULT NULL,
  `password` varchar(100) DEFAULT NULL,
  `employeeName` varchar(50) NOT NULL,
  `orgChartName` varchar(100) DEFAULT NULL,
  `department` varchar(100) DEFAULT NULL,
  `company` varchar(100) DEFAULT NULL,
  `startwork` datetime DEFAULT NULL,
  `employer` varchar(10) DEFAULT NULL,
  `gender` varchar(100) DEFAULT NULL,
  `probation_days` decimal(10,0) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `employeeName_unique` (`employeeName`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

Table Leave
CREATE TABLE `Leave` (
  `id` int NOT NULL AUTO_INCREMENT,
  `request_id` int DEFAULT NULL,
  `start` datetime DEFAULT NULL,
  `end` datetime DEFAULT NULL,
  `reason` varchar(255) DEFAULT NULL,
  `type` int DEFAULT NULL,
  `count_leave` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `created_by` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=322 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

Table Leave_doc
CREATE TABLE `Leave_doc` (
  `id` int NOT NULL AUTO_INCREMENT,
  `leave_id` int DEFAULT NULL,
  `path` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

Table Leave_history_amount
CREATE TABLE `Leave_history_amount` (
  `id` int NOT NULL AUTO_INCREMENT,
  `emp_id` varchar(50) DEFAULT NULL,
  `leader_emp_id` varchar(50) DEFAULT NULL,
  `leave_type_id` varchar(50) DEFAULT NULL,
  `reason` varchar(255) DEFAULT NULL,
  `oldMax` decimal(10,0) DEFAULT NULL,
  `oldRemain` decimal(10,0) DEFAULT NULL,
  `newMax` decimal(10,0) DEFAULT NULL,
  `newRemain` decimal(10,0) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `create_by` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=65 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

 Table Leave_quota
CREATE TABLE `Leave_quota` (
  `id` int NOT NULL AUTO_INCREMENT,
  `emp_id` varchar(10) DEFAULT NULL,
  `leave_type_id` int DEFAULT NULL,
  `year` int DEFAULT NULL,
  `max` decimal(6,2) DEFAULT NULL,
  `remain` decimal(6,2) DEFAULT NULL,
  `lastMax` decimal(6,2) DEFAULT NULL,
  `lastRemain` decimal(6,2) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `emp_id` (`emp_id`)
) ENGINE=InnoDB AUTO_INCREMENT=737 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

Table Leave_type
CREATE TABLE `Leave_type` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name_th` varchar(255) DEFAULT NULL,
  `name_en` varchar(255) DEFAULT NULL,
  `description` varchar(255) DEFAULT NULL,
  `amount` varchar(255) DEFAULT NULL,
  `gender` varchar(255) DEFAULT NULL,
  `min_time_leave` varchar(255) DEFAULT NULL,
  `probation` tinyint DEFAULT NULL,
  `non_pay` tinyint DEFAULT NULL,
  `carry_over` tinyint DEFAULT NULL,
  `max_carry` varchar(255) DEFAULT NULL,
  `carry_over_cap` varchar(255) DEFAULT NULL,
  `carry_over_expiration_date` varchar(255) DEFAULT NULL,
  `count_probation` tinyint DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `created_by` varchar(26) DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `updated_by` varchar(255) DEFAULT NULL,
  `is_deleted` tinyint DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=45 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

Table Request
CREATE TABLE `Request` (
  `id` int NOT NULL AUTO_INCREMENT,
  `doc_no` varchar(100) DEFAULT NULL,
  `title` varchar(100) DEFAULT NULL,
  `type` int DEFAULT NULL,
  `sts` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=214 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

Table Request_type
CREATE TABLE `Request_type` (
  `id` int NOT NULL,
  `name` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

Table approval 
CREATE TABLE `approval` (
  `id` int NOT NULL AUTO_INCREMENT,
  `request_id` int DEFAULT NULL,
  `level` int DEFAULT NULL,
  `approval_status` varchar(255) DEFAULT NULL,
  `reason` varchar(255) DEFAULT NULL,
  `org_chart` varchar(255) DEFAULT NULL,
  `approve_emp` varchar(255) DEFAULT NULL,
  `level_position` varchar(255) DEFAULT NULL,
  `action_at` timestamp NULL DEFAULT NULL,
  `action_by` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=189 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

//------------------------------------------------------------------------- View --------------------------------------------------------------------------//

View Get_emp_data
CREATE OR REPLACE
ALGORITHM = UNDEFINED VIEW `Get_emp_data` AS
select
    `e`.`id` AS `id`,
    `e`.`userName` AS `userName`,
    `e`.`password` AS `password`,
    `e`.`employeeName` AS `employeeName`,
    `e`.`orgChartName` AS `orgChartName`,
    `e`.`department` AS `department`,
    `e`.`company` AS `company`,
    `e`.`startwork` AS `startwork`,
    `e`.`gender` AS `gender`,
    `e`.`probation_days` AS `probation_days`,
    `e`.`employer` AS `employer`,
    `boss`.`employeeName` AS `employerName`
from
    (`Employee` `e`
left join `Employee` `boss` on
    ((`e`.`employer` = `boss`.`id`)));

View Leave_data_all
SELECT
  `lt`.`id` AS `id`,
  `lt`.`name_th` AS `name_th`,
  `lt`.`gender` AS `gender`,
  `lt`.`probation` AS `probation`,
  `lt`.`carry_over` AS `carry_over`,
  `lt`.`description` AS `description`,
  `lt`.`is_deleted` AS `is_deleted`,
  `lt`.`amount` AS `amount`,
  `lt`.`max_carry` AS `max_carry`,
  `lq`.`id` AS `quotaID`,
  `lq`.`max` AS `max`,
  `lq`.`remain` AS `remain`,
  `lq`.`lastMax` AS `lastMax`,
  `lq`.`lastRemain` AS `lastRemain`,
  `lq`.`emp_id` AS `empID`,
  `lq`.`year` AS `years`,
  (`lq`.`max` + `lq`.`lastMax`) AS `total_quota`,
  (`lq`.`remain` + `lq`.`lastRemain`) AS `remain_quota`,
  ((`lq`.`max` + `lq`.`lastMax`) - (`lq`.`remain` + `lq`.`lastRemain`)) AS `used_quota`,
  round(((`lq`.`remain` / nullif(`lq`.`max`, 0)) * 100), 2) AS `progress`,
  round(((`lq`.`lastRemain` / nullif(`lq`.`lastMax`, 0)) * 100), 2) AS `carry_progress`
from
  (`Leave_type` `lt` LEFT JOIN `Leave_quota` `lq` ON ((`lt`.`id` = `lq`.`leave_type_id`)))
where
  (`lt`.`is_deleted` = 0)
order by
  `lt`.`id`

View Leave_history

CREATE OR REPLACE
ALGORITHM = UNDEFINED VIEW `Leave_history` AS
select
    `lha`.`id` AS `history_id`,
    `lha`.`created_at` AS `action_date`,
    `lha`.`reason` AS `reason`,
    `lha`.`newMax` AS `newMax_amount`,
    `lha`.`newRemain` AS `newRemain_amount`,
    `lha`.`emp_id` AS `emp_id`,
    `emp`.`employeeName` AS `employee_name`,
    `emp`.`company` AS `company`,
    `emp`.`department` AS `department`,
    `emp`.`orgChartName` AS `position`,
    `emp`.`startwork` AS `startwork`,
    `emp`.`employer` AS `leader_id`,
    `leader`.`employeeName` AS `leader_name`,
    `lha`.`create_by` AS `operator_id`,
    `operator`.`employeeName` AS `operator_name`,
    `lha`.`leave_type_id` AS `leave_type_id`,
    `lt`.`name_th` AS `leave_type_name`
from
    ((((`Leave_history_amount` `lha`
left join `Employee` `emp` on
    ((`lha`.`emp_id` = `emp`.`id`)))
left join `Employee` `leader` on
    ((`emp`.`employer` = `leader`.`id`)))
left join `Employee` `operator` on
    ((`lha`.`create_by` = `operator`.`id`)))
left join `Leave_type` `lt` on
    ((`lha`.`leave_type_id` = `lt`.`id`)));

View Leave_quota_all

CREATE OR REPLACE
ALGORITHM = UNDEFINED VIEW `Leave_quota_all` AS
select
    `rq`.`id` AS `request_id`,
    `rq`.`doc_no` AS `doc_no`,
    `rq`.`sts` AS `sts`,
    `rq`.`created_by` AS `created_by`,
    `rq`.`created_at` AS `created_at`,
    `rq`.`title` AS `title`,
    `lt`.`name_th` AS `name_th`,
    `lt`.`id` AS `id`,
    `lt`.`carry_over` AS `carry_over`,
    `lt`.`description` AS `description`,
    `l`.`start` AS `start`,
    `l`.`end` AS `end`,
    `l`.`reason` AS `reason`,
    `l`.`created_by` AS `leave_created_by`,
    `ap`.`approve_emp` AS `approve_emp`,
    `ap`.`action_at` AS `ap_action_at`,
    `ap`.`action_by` AS `ap_action_by`,
    `ap`.`reason` AS `reason_app`,
    `lq`.`lastMax` AS `lastMax`,
    `lq`.`lastRemain` AS `lastRemain`,
    `lq`.`year` AS `year`,
    `boss`.`employeeName` AS `employer_Name`,
    `approver`.`employeeName` AS `approver_Name`,
    (`lq`.`max` + `lq`.`lastMax`) AS `total_quota`,
    (`lq`.`remain` + `lq`.`lastRemain`) AS `remain_quota`,
    ((`lq`.`max` + `lq`.`lastMax`) - (`lq`.`remain` + `lq`.`lastRemain`)) AS `used_quota`,
    ((`lq`.`remain` / nullif(`lq`.`max`, 0)) * 100) AS `progress`,
    ifnull(((coalesce(`lq`.`lastRemain`, 0) / nullif(coalesce(`lq`.`lastMax`, 0), 0)) * 100), 0) AS `carry_progress`,
    (timestampdiff(MINUTE, `l`.`start`, `l`.`end`) / 60) AS `hours_leave_used`
from
    (((((((`Request` `rq`
join `Leave` `l` on
    ((`l`.`request_id` = `rq`.`id`)))
join `Leave_type` `lt` on
    ((`l`.`type` = `lt`.`id`)))
join `approval` `ap` on
    ((`ap`.`request_id` = `rq`.`id`)))
left join `Leave_quota` `lq` on
    (((`lq`.`leave_type_id` = `lt`.`id`) and (`lq`.`emp_id` = `rq`.`created_by`) and (`lq`.`year` = year(`rq`.`created_at`)))))
join `Employee` `e` on
    ((`rq`.`created_by` = `e`.`id`)))
left join `Employee` `boss` on
    ((`e`.`employer` = `boss`.`id`)))
left join `Employee` `approver` on
    ((`ap`.`action_by` = `approver`.`id`)))
order by
    `rq`.`id` desc;