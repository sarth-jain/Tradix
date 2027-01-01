import React from 'react';
import Hero from './Hero';
import CreateTicket from './CreateTicket';

function Support() {
    const [query, setQuery] = React.useState("");
    return ( 
        <>
            <Hero query={query} onSearch={setQuery} />
            <CreateTicket query={query} />
        </>
     );
}

export default Support;