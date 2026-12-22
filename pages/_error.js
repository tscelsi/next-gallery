import React from 'react'
import ErrorMessage from '../src/components/ErrorMessage';

function Error({ statusCode }) {
    return (
        <ErrorMessage>
            {statusCode ? `Something went wrong (error ${statusCode})` : "Something went wrong"}
        </ErrorMessage>
    )
}

Error.getInitialProps = ({ res, err }) => {
    const statusCode = res ? res.statusCode : err ? err.statusCode : 404
    return { statusCode }
}

export default Error
