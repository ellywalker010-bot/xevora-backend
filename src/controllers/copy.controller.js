// const CopyTrader = require('../models/CopyTrader');
// const { db } = require('../config/database');

// // ================ USER ENDPOINTS ================

// exports.getProviders = async (req, res) => {
//     try {
//         const providers = await CopyTrader.getAllProviders();
//         res.status(200).json({
//             success: true,
//             data: { providers }
//         });
//     } catch (error) {
//         console.error('Get providers error:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Failed to get providers'
//         });
//     }
// };

// exports.getTopProviders = async (req, res) => {
//     try {
//         const limit = req.query.limit || 10;
//         const providers = await CopyTrader.getTopProviders(limit);
//         res.status(200).json({
//             success: true,
//             data: { providers }
//         });
//     } catch (error) {
//         console.error('Get top providers error:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Failed to get top providers'
//         });
//     }
// };

// exports.getProviderDetails = async (req, res) => {
//     try {
//         const providerId = req.params.id;
//         const provider = await CopyTrader.getProviderById(providerId);
        
//         if (!provider) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'Provider not found'
//             });
//         }

//         const isSubscribed = await CopyTrader.isSubscribed(req.user.id, providerId);
//         const trades = await CopyTrader.getProviderTrades(providerId, 5);
//         const stats = await CopyTrader.getProviderStats(providerId);

//         res.status(200).json({
//             success: true,
//             data: {
//                 provider,
//                 isSubscribed,
//                 trades,
//                 stats
//             }
//         });
//     } catch (error) {
//         console.error('Get provider details error:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Failed to get provider details'
//         });
//     }
// };

// exports.subscribeToProvider = async (req, res) => {
//     try {
//         const providerId = req.params.id;
//         const userId = req.user.id;
//         const { amount } = req.body;

//         const provider = await CopyTrader.getProviderById(providerId);
//         if (!provider) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'Provider not found'
//             });
//         }

//         const isSubscribed = await CopyTrader.isSubscribed(userId, providerId);
//         if (isSubscribed) {
//             return res.status(400).json({
//                 success: false,
//                 message: 'Already subscribed to this provider'
//             });
//         }

//         const subscriptionId = await CopyTrader.subscribeUser(userId, providerId, amount || 0);

//         res.status(200).json({
//             success: true,
//             message: 'Successfully subscribed to provider!',
//             data: { subscriptionId }
//         });
//     } catch (error) {
//         console.error('Subscribe error:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Failed to subscribe to provider'
//         });
//     }
// };

// exports.unsubscribeFromProvider = async (req, res) => {
//     try {
//         const providerId = req.params.id;
//         const userId = req.user.id;

//         const result = await CopyTrader.unsubscribeUser(userId, providerId);
        
//         if (!result) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'No active subscription found'
//             });
//         }

//         res.status(200).json({
//             success: true,
//             message: 'Successfully unsubscribed from provider'
//         });
//     } catch (error) {
//         console.error('Unsubscribe error:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Failed to unsubscribe from provider'
//         });
//     }
// };

// exports.getMySubscriptions = async (req, res) => {
//     try {
//         const subscriptions = await CopyTrader.getUserSubscriptions(req.user.id);
//         res.status(200).json({
//             success: true,
//             data: { subscriptions }
//         });
//     } catch (error) {
//         console.error('Get subscriptions error:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Failed to get subscriptions'
//         });
//     }
// };

// // ================ APPLICATION ENDPOINTS ================

// exports.getApplicationFee = async (req, res) => {
//     try {
//         const fee = await CopyTrader.getApplicationFee();
//         res.status(200).json({
//             success: true,
//             data: { fee }
//         });
//     } catch (error) {
//         console.error('Get application fee error:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Failed to get application fee'
//         });
//     }
// };

// exports.checkCanApply = async (req, res) => {
//     try {
//         const result = await CopyTrader.canApply(req.user.id);
//         res.status(200).json({
//             success: true,
//             data: result
//         });
//     } catch (error) {
//         console.error('Check can apply error:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Failed to check application eligibility'
//         });
//     }
// };

// exports.submitApplication = async (req, res) => {
//     try {
//         const {
//             display_name, bio, strategy, trading_pairs,
//             experience_years, platform, fee_percentage, min_investment,
//             risk_level, payment_id
//         } = req.body;

//         const canApply = await CopyTrader.canApply(req.user.id);
//         if (!canApply.canApply) {
//             return res.status(400).json({
//                 success: false,
//                 message: canApply.reason
//             });
//         }

//         const applicationFee = await CopyTrader.getApplicationFee();

//         const applicationId = await CopyTrader.submitApplication({
//             user_id: req.user.id,
//             display_name,
//             bio,
//             strategy,
//             trading_pairs,
//             experience_years: experience_years || 0,
//             platform: platform || 'MT5',
//             fee_percentage: fee_percentage || 10,
//             min_investment: min_investment || 100,
//             risk_level: risk_level || 'Medium',
//             application_fee: applicationFee,
//             payment_id: payment_id || `APP-${Date.now()}`
//         });

//         res.status(200).json({
//             success: true,
//             message: 'Application submitted successfully!',
//             data: { applicationId }
//         });
//     } catch (error) {
//         console.error('Submit application error:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Failed to submit application'
//         });
//     }
// };

// exports.getApplicationStatus = async (req, res) => {
//     try {
//         const application = await CopyTrader.getUserApplication(req.user.id);
//         res.status(200).json({
//             success: true,
//             data: { application }
//         });
//     } catch (error) {
//         console.error('Get application status error:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Failed to get application status'
//         });
//     }
// };

// // ================ ADMIN ENDPOINTS ================

// exports.getApplications = async (req, res) => {
//     try {
//         const { status } = req.query;
//         const applications = await CopyTrader.getApplications(status || 'pending');
//         res.status(200).json({
//             success: true,
//             data: { applications }
//         });
//     } catch (error) {
//         console.error('Get applications error:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Failed to get applications'
//         });
//     }
// };

// exports.approveApplication = async (req, res) => {
//     try {
//         const applicationId = req.params.id;
//         const traderId = await CopyTrader.approveApplication(applicationId, req.user.id);
        
//         if (!traderId) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'Application not found'
//             });
//         }

//         res.status(200).json({
//             success: true,
//             message: 'Application approved! Trader is now active.',
//             data: { traderId }
//         });
//     } catch (error) {
//         console.error('Approve application error:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Failed to approve application'
//         });
//     }
// };

// exports.rejectApplication = async (req, res) => {
//     try {
//         const applicationId = req.params.id;
//         const { reason } = req.body;

//         await CopyTrader.rejectApplication(applicationId, req.user.id, reason || 'Not qualified');

//         res.status(200).json({
//             success: true,
//             message: 'Application rejected'
//         });
//     } catch (error) {
//         console.error('Reject application error:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Failed to reject application'
//         });
//     }
// };

// // ================ ADMIN TRADER MANAGEMENT ================

// exports.disableTrader = async (req, res) => {
//     try {
//         const traderId = req.params.id;
//         const { reason } = req.body;

//         const trader = await CopyTrader.disableTrader(traderId, reason || 'Disabled by admin');
        
//         if (!trader) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'Trader not found'
//             });
//         }

//         res.status(200).json({
//             success: true,
//             message: 'Trader has been disabled/revoked',
//             data: { trader }
//         });
//     } catch (error) {
//         console.error('Disable trader error:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Failed to disable trader'
//         });
//     }
// };

// exports.enableTrader = async (req, res) => {
//     try {
//         const traderId = req.params.id;
//         const trader = await CopyTrader.enableTrader(traderId);
        
//         if (!trader) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'Trader not found'
//             });
//         }

//         res.status(200).json({
//             success: true,
//             message: 'Trader has been re-enabled',
//             data: { trader }
//         });
//     } catch (error) {
//         console.error('Enable trader error:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Failed to enable trader'
//         });
//     }
// };

// exports.getDisabledTraders = async (req, res) => {
//     try {
//         const traders = await CopyTrader.getDisabledTraders();
//         res.status(200).json({
//             success: true,
//             data: { traders }
//         });
//     } catch (error) {
//         console.error('Get disabled traders error:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Failed to get disabled traders'
//         });
//     }
// };

// exports.createProvider = async (req, res) => {
//     try {
//         const provider = await CopyTrader.createProvider(req.body);
//         res.status(201).json({
//             success: true,
//             message: 'Provider created successfully',
//             data: { provider }
//         });
//     } catch (error) {
//         console.error('Create provider error:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Failed to create provider'
//         });
//     }
// };

// exports.updateProvider = async (req, res) => {
//     try {
//         const providerId = req.params.id;
//         const provider = await CopyTrader.getProviderById(providerId);
        
//         if (!provider) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'Provider not found'
//             });
//         }

//         const updatedProvider = await CopyTrader.updateProviderStats(providerId, req.body);
        
//         res.status(200).json({
//             success: true,
//             message: 'Provider updated successfully',
//             data: { provider: updatedProvider }
//         });
//     } catch (error) {
//         console.error('Update provider error:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Failed to update provider'
//         });
//     }
// };

// exports.getAllSubscriptions = async (req, res) => {
//     try {
//         const subscriptions = await CopyTrader.getAllSubscriptions();
//         res.status(200).json({
//             success: true,
//             data: { subscriptions }
//         });
//     } catch (error) {
//         console.error('Get all subscriptions error:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Failed to get subscriptions'
//         });
//     }
// };


const CopyTrader = require('../models/CopyTrader');
const { db } = require('../config/database');

// ================ USER ENDPOINTS ================

exports.getProviders = async (req, res) => {
    try {
        const providers = await CopyTrader.getAllProviders();
        res.status(200).json({
            success: true,
            data: { providers }
        });
    } catch (error) {
        console.error('Get providers error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get providers'
        });
    }
};

exports.getTopProviders = async (req, res) => {
    try {
        const limit = req.query.limit || 10;
        const providers = await CopyTrader.getTopProviders(limit);
        res.status(200).json({
            success: true,
            data: { providers }
        });
    } catch (error) {
        console.error('Get top providers error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get top providers'
        });
    }
};

exports.getProviderDetails = async (req, res) => {
    try {
        const providerId = req.params.id;
        const provider = await CopyTrader.getProviderById(providerId);
        
        if (!provider) {
            return res.status(404).json({
                success: false,
                message: 'Provider not found'
            });
        }

        const isSubscribed = await CopyTrader.isSubscribed(req.user.id, providerId);
        const trades = await CopyTrader.getProviderTrades(providerId, 5);
        const stats = await CopyTrader.getProviderStats(providerId);

        res.status(200).json({
            success: true,
            data: {
                provider,
                isSubscribed,
                trades,
                stats
            }
        });
    } catch (error) {
        console.error('Get provider details error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get provider details'
        });
    }
};

exports.subscribeToProvider = async (req, res) => {
    try {
        const providerId = req.params.id;
        const userId = req.user.id;
        const { amount } = req.body;

        const provider = await CopyTrader.getProviderById(providerId);
        if (!provider) {
            return res.status(404).json({
                success: false,
                message: 'Provider not found'
            });
        }

        const isSubscribed = await CopyTrader.isSubscribed(userId, providerId);
        if (isSubscribed) {
            return res.status(400).json({
                success: false,
                message: 'Already subscribed to this provider'
            });
        }

        const subscriptionId = await CopyTrader.subscribeUser(userId, providerId, amount || 0);

        res.status(200).json({
            success: true,
            message: 'Successfully subscribed to provider!',
            data: { subscriptionId }
        });
    } catch (error) {
        console.error('Subscribe error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to subscribe to provider'
        });
    }
};

exports.unsubscribeFromProvider = async (req, res) => {
    try {
        const providerId = req.params.id;
        const userId = req.user.id;

        const result = await CopyTrader.unsubscribeUser(userId, providerId);
        
        if (!result) {
            return res.status(404).json({
                success: false,
                message: 'No active subscription found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Successfully unsubscribed from provider'
        });
    } catch (error) {
        console.error('Unsubscribe error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to unsubscribe from provider'
        });
    }
};

exports.getMySubscriptions = async (req, res) => {
    try {
        const subscriptions = await CopyTrader.getUserSubscriptions(req.user.id);
        res.status(200).json({
            success: true,
            data: { subscriptions }
        });
    } catch (error) {
        console.error('Get subscriptions error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get subscriptions'
        });
    }
};

// ================ APPLICATION ENDPOINTS ================

exports.getApplicationFee = async (req, res) => {
    try {
        const fee = await CopyTrader.getApplicationFee();
        res.status(200).json({
            success: true,
            data: { fee }
        });
    } catch (error) {
        console.error('Get application fee error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get application fee'
        });
    }
};

exports.checkCanApply = async (req, res) => {
    try {
        const result = await CopyTrader.canApply(req.user.id);
        res.status(200).json({
            success: true,
            data: result
        });
    } catch (error) {
        console.error('Check can apply error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to check application eligibility'
        });
    }
};

exports.submitApplication = async (req, res) => {
    try {
        const {
            display_name, bio, strategy, trading_pairs,
            experience_years, platform, fee_percentage, min_investment,
            risk_level, payment_id
        } = req.body;

        const canApply = await CopyTrader.canApply(req.user.id);
        if (!canApply.canApply) {
            return res.status(400).json({
                success: false,
                message: canApply.reason
            });
        }

        const applicationFee = await CopyTrader.getApplicationFee();

        const applicationId = await CopyTrader.submitApplication({
            user_id: req.user.id,
            display_name,
            bio,
            strategy,
            trading_pairs,
            experience_years: experience_years || 0,
            platform: platform || 'MT5',
            fee_percentage: fee_percentage || 10,
            min_investment: min_investment || 100,
            risk_level: risk_level || 'Medium',
            application_fee: applicationFee,
            payment_id: payment_id || `APP-${Date.now()}`
        });

        res.status(200).json({
            success: true,
            message: 'Application submitted successfully!',
            data: { applicationId }
        });
    } catch (error) {
        console.error('Submit application error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to submit application'
        });
    }
};

exports.getApplicationStatus = async (req, res) => {
    try {
        const application = await CopyTrader.getUserApplication(req.user.id);
        res.status(200).json({
            success: true,
            data: { application }
        });
    } catch (error) {
        console.error('Get application status error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get application status'
        });
    }
};

// ================ ADMIN ENDPOINTS ================

exports.getApplications = async (req, res) => {
    try {
        const { status } = req.query;
        const applications = await CopyTrader.getApplications(status || 'pending');
        res.status(200).json({
            success: true,
            data: { applications }
        });
    } catch (error) {
        console.error('Get applications error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get applications'
        });
    }
};

exports.approveApplication = async (req, res) => {
    try {
        const applicationId = req.params.id;
        const traderId = await CopyTrader.approveApplication(applicationId, req.user.id);
        
        if (!traderId) {
            return res.status(404).json({
                success: false,
                message: 'Application not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Application approved! Trader is now active.',
            data: { traderId }
        });
    } catch (error) {
        console.error('Approve application error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to approve application'
        });
    }
};

exports.rejectApplication = async (req, res) => {
    try {
        const applicationId = req.params.id;
        const { reason } = req.body;

        await CopyTrader.rejectApplication(applicationId, req.user.id, reason || 'Not qualified');

        res.status(200).json({
            success: true,
            message: 'Application rejected'
        });
    } catch (error) {
        console.error('Reject application error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to reject application'
        });
    }
};

// ================ ADMIN TRADER MANAGEMENT ================

exports.disableTrader = async (req, res) => {
    try {
        const id = req.params.id;
        const { reason } = req.body;

        // First try to find by trader ID
        let trader = await CopyTrader.getProviderById(id);
        
        // If not found, try to find by user ID
        if (!trader) {
            trader = await CopyTrader.getTraderByUserId(id);
        }

        if (!trader) {
            return res.status(404).json({
                success: false,
                message: 'Trader not found'
            });
        }

        const disabledTrader = await CopyTrader.disableTrader(trader.id, reason || 'Disabled by admin');

        res.status(200).json({
            success: true,
            message: 'Trader has been disabled/revoked',
            data: { trader: disabledTrader }
        });
    } catch (error) {
        console.error('Disable trader error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to disable trader'
        });
    }
};

exports.enableTrader = async (req, res) => {
    try {
        const traderId = req.params.id;
        const trader = await CopyTrader.enableTrader(traderId);
        
        if (!trader) {
            return res.status(404).json({
                success: false,
                message: 'Trader not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Trader has been re-enabled',
            data: { trader }
        });
    } catch (error) {
        console.error('Enable trader error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to enable trader'
        });
    }
};

exports.getDisabledTraders = async (req, res) => {
    try {
        const traders = await CopyTrader.getDisabledTraders();
        res.status(200).json({
            success: true,
            data: { traders }
        });
    } catch (error) {
        console.error('Get disabled traders error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get disabled traders'
        });
    }
};

exports.createProvider = async (req, res) => {
    try {
        const provider = await CopyTrader.createProvider(req.body);
        res.status(201).json({
            success: true,
            message: 'Provider created successfully',
            data: { provider }
        });
    } catch (error) {
        console.error('Create provider error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create provider'
        });
    }
};

exports.updateProvider = async (req, res) => {
    try {
        const providerId = req.params.id;
        const provider = await CopyTrader.getProviderById(providerId);
        
        if (!provider) {
            return res.status(404).json({
                success: false,
                message: 'Provider not found'
            });
        }

        const updatedProvider = await CopyTrader.updateProviderStats(providerId, req.body);
        
        res.status(200).json({
            success: true,
            message: 'Provider updated successfully',
            data: { provider: updatedProvider }
        });
    } catch (error) {
        console.error('Update provider error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update provider'
        });
    }
};

exports.getAllSubscriptions = async (req, res) => {
    try {
        const subscriptions = await CopyTrader.getAllSubscriptions();
        res.status(200).json({
            success: true,
            data: { subscriptions }
        });
    } catch (error) {
        console.error('Get all subscriptions error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get subscriptions'
        });
    }
};