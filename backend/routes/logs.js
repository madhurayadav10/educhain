const express = require("express");

const router = express.Router();

const Log = require("../models/Log");

const {
  protect,
  adminOnly,
} = require("../middleware/auth");

const {
  successResponse,
  errorResponse,
} = require("../utils/response");

/*
==================================================
GET ALL LOGS
Supports:
- /logs?role=
- /logs?search=
- /logs?type=
==================================================
*/

router.get(
  "/",
  protect,
  adminOnly,
  async (req, res) => {
    try {
      const {
        role,
        search,
        type,
      } = req.query;

      const filter = {};

      /*
      ==========================================
      ROLE FILTER
      ==========================================
      */

      if (role) {
        filter.role = role;
      }

      /*
      ==========================================
      TYPE FILTER
      ==========================================
      */

      if (type) {
        filter.type = type;
      }

      /*
      ==========================================
      SEARCH FILTER
      ==========================================
      */

      if (search) {
        filter.$or = [
          {
            action: {
              $regex: search,
              $options: "i",
            },
          },

          {
            user: {
              $regex: search,
              $options: "i",
            },
          },

          {
            target: {
              $regex: search,
              $options: "i",
            },
          },
        ];
      }

      /*
      ==========================================
      FETCH LOGS
      ==========================================
      */

      const logs = await Log.find(filter)
        .sort({
          createdAt: -1,
        });

      /*
      ==========================================
      RESPONSE
      ==========================================
      */

      return successResponse(
        res,
        logs,
        "Logs fetched successfully",
        {
          logs,
        }
      );
    } catch (error) {
      console.log(
        "LOG FETCH ERROR:",
        error
      );

      return errorResponse(
        res,
        error.message ||
          "Failed to fetch logs",
        500
      );
    }
  }
);

module.exports = router;