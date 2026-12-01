import React from 'react';

function Education() {
    return ( 
        <div className='container mt-5'>
            <div className='row'>
                <div className='col-6'>
                    <img src='media/images/education.svg' style={{width:"75%"}} alt="education"></img>
                </div>
                <div className='col-6'>
                    <h1 className='mb-3 fs-2'>Free and Open market education</h1>
                    <p>Tradix Varsity, the largest online stock market education library covering everything from the basics to advanced options trading.</p>

                    <a href='' style={{textDecoration:"none"}}>Tradix Varsity <i className="fa fa-long-arrow-right" aria-hidden="true"></i></a>
                    <p className='mt-5'>TradingQ&A, the most active trading and investment community in India for all your market related queries.</p>
                    <a href='' style={{textDecoration:"none"}}>TradingQ&A <i className="fa fa-long-arrow-right" aria-hidden="true"></i></a>
                </div>
            </div>
        </div>
     );
}

export default Education;